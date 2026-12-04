// Executar somente pelo Emulator Suite. Nunca usa projeto real.
import { readFileSync } from "node:fs";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { beforeAll, afterAll, it } from "vitest";
import { createMission, defaults } from "../src/domain/mission";
let env: RulesTestEnvironment;
beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-transportsim360",
    firestore: {
      rules: readFileSync("firestore.rules", "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
  await env.clearFirestore();
  const { Timestamp } = await import("firebase/firestore");
  await env.withSecurityRulesDisabled(async (context) => {
    for (const uid of ["alice", "routes-user", "enterprise", "replan"])
      await setDoc(doc(context.firestore(), "trials", uid), {
        startedAt: Timestamp.now(),
      });
  });
});
afterAll(async () => {
  await env.cleanup();
});
it("nega não autenticados e acesso a UID alheio", async () => {
  await assertFails(
    getDoc(doc(env.unauthenticatedContext().firestore(), "users/alice")),
  );
  await assertFails(
    getDoc(doc(env.authenticatedContext("bob").firestore(), "users/alice")),
  );
});
it("vincula o perfil ao e-mail autenticado e protege o registro de aceite", async () => {
  const db = env.authenticatedContext("alice", { email: "alice@example.com" }).firestore();
  const ref = doc(db, "users/alice");
  const profile = { name: "Alice", email: "alice@example.com", createdAt: new Date().toISOString() };
  const acceptance = { termsVersion: "2026-12-03", termsAcceptedAt: serverTimestamp() };
  await assertFails(setDoc(ref, { ...profile, email: "outro@example.com", ...acceptance }));
  await assertFails(setDoc(ref, { ...profile, termsVersion: "2026-12-03" }));
  await assertSucceeds(setDoc(ref, { ...profile, ...acceptance }));
  await assertFails(updateDoc(ref, { termsAcceptedAt: serverTimestamp() }));
  await assertFails(updateDoc(ref, { admin: true }));
  await assertSucceeds(updateDoc(ref, { name: "Alice Silva" }));
});
it("valida missão, revisão e parâmetros imutáveis", async () => {
  const db = env.authenticatedContext("alice").firestore();
  const m = { ...createMission(defaults, 1), revision: 1 };
  const ref = doc(db, "users/alice/missions", m.id);
  await assertSucceeds(setDoc(ref, m));
  await assertFails(updateDoc(ref, { step: 100, revision: 2 }));
  await assertFails(updateDoc(ref, { step: 1, revision: 1 }));
  await assertFails(
    updateDoc(ref, { input: { ...defaults, freight: -10 }, revision: 2 }),
  );
  await assertSucceeds(
    updateDoc(ref, { checks: { "0:0": true }, revision: 2 }),
  );
  await assertFails(
    getDoc(
      doc(
        env.authenticatedContext("bob").firestore(),
        "users/alice/missions",
        m.id,
      ),
    ),
  );
});
it("salva trechos, valida coordenadas e bloqueia mudança de rota após saída", async () => {
  const db = env.authenticatedContext("routes-user").firestore();
  const routePlan = {
    stops: [
      {
        name: "São Paulo",
        uf: "SP",
        cityId: 3550308,
        lat: -23.55,
        lng: -46.63,
      },
      {
        name: "Rio de Janeiro",
        uf: "RJ",
        cityId: 3304557,
        lat: -22.9,
        lng: -43.17,
      },
    ],
    geometry: [
      { lat: -23.55, lng: -46.63 },
      { lat: -22.9, lng: -43.17 },
    ],
    legs: [{ distanceKm: 450, durationHours: 7 }],
    provider: "OSRM",
    calculatedAt: new Date().toISOString(),
  };
  const m = { ...createMission(defaults, 1), revision: 1 };
  const ref = doc(db, "users/routes-user/missions", m.id);
  await assertSucceeds(setDoc(ref, m));
  await assertSucceeds(
    updateDoc(ref, {
      input: { ...defaults, routePlan, distance: 450 },
      revision: 2,
    }),
  );
  await assertFails(updateDoc(ref, { journeyProgress: 2, revision: 3 }));
  await assertSucceeds(
    updateDoc(ref, { step: 8, journeyProgress: 0, revision: 3 }),
  );
  await assertFails(
    updateDoc(ref, {
      input: { ...defaults, routePlan, distance: 500 },
      revision: 4,
    }),
  );
  await assertSucceeds(updateDoc(ref, { journeyProgress: 1, revision: 4 }));
});
it("protege configuração comercial, pagamento e liberação de assinatura", async () => {
  const { serverTimestamp, Timestamp, writeBatch } = await import("firebase/firestore");
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "admins/operator"), {
      granted: true,
    });
  });
  const admin = env
    .authenticatedContext("operator", {
      email: "getuliopedromoreirafilho@gmail.com",
    })
    .firestore();
  const student = env
    .authenticatedContext("student", { email: "student@example.com" })
    .firestore();
  const config = {
    enabled: true,
    name: "Mensal",
    priceCents: 4990,
    days: 30,
    pixKey: "pix@example.com",
    recipient: "Academia",
  };
  await assertFails(setDoc(doc(student, "admins/student"), { granted: true }));
  await assertFails(setDoc(doc(student, "billing/config"), config));
  await assertSucceeds(setDoc(doc(admin, "billing/config"), config));
  const payment = {
    uid: "student",
    email: "student@example.com",
    status: "pending",
    priceCents: 4990,
    days: 30,
    planName: "Mensal",
    payerName: "Aluno",
    reference: "E123456789",
    createdAt: serverTimestamp(),
  };
  await assertFails(
    setDoc(doc(student, "paymentRequests/forged"), {
      ...payment,
      priceCents: 1,
    }),
  );
  await assertSucceeds(setDoc(doc(student, "paymentRequests/valid"), payment));
  await assertFails(
    updateDoc(doc(student, "paymentRequests/valid"), { status: "approved" }),
  );
  await assertFails(
    setDoc(doc(student, "subscriptions/student"), {
      expiresAt: Timestamp.fromMillis(Date.now() + 86400000),
      paymentId: "valid",
      updatedAt: serverTimestamp(),
    }),
  );
  const m = { ...createMission(defaults, 1), revision: 1 };
  await assertFails(setDoc(doc(student, "users/student/missions", m.id), m));
  const approval = (paymentId: string, bankId: string, expiresAt: ReturnType<typeof Timestamp.fromMillis>) => {
    const batch = writeBatch(admin);
    batch.set(doc(admin, "pixReceipts", bankId), {
      paymentId,
      recordedAt: serverTimestamp(),
    });
    batch.update(doc(admin, "paymentRequests", paymentId), {
      status: "approved",
      bankEndToEndId: bankId,
      reviewedBy: "operator",
      reviewedAt: serverTimestamp(),
    });
    batch.set(doc(admin, "subscriptions/student"), {
      expiresAt,
      paymentId,
      updatedAt: serverTimestamp(),
    });
    return batch.commit();
  };
  const bankId = "E" + "1".repeat(31);
  const expiresAt = Timestamp.fromMillis(Date.now() + 30 * 86400000);
  await assertFails(updateDoc(doc(admin, "paymentRequests/valid"), {
    status: "approved",
    bankEndToEndId: bankId,
    reviewedBy: "operator",
    reviewedAt: serverTimestamp(),
  }));
  await assertSucceeds(approval("valid", bankId, expiresAt));
  await assertFails(getDoc(doc(student, "pixReceipts", bankId)));
  await assertFails(setDoc(doc(admin, "subscriptions/student"), {
    expiresAt,
    paymentId: "valid",
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(setDoc(doc(student, "paymentRequests/repeated-pix"), payment));
  await assertFails(approval("repeated-pix", bankId, expiresAt));
  await assertSucceeds(updateDoc(doc(admin, "paymentRequests/repeated-pix"), {
    status: "rejected", reviewedBy: "operator", reviewedAt: serverTimestamp(),
  }));

  for (const id of ["renewal-a", "renewal-b"]) {
    await assertSucceeds(setDoc(doc(student, "paymentRequests", id), payment));
  }
  const renewalId = "E" + "2".repeat(31);
  const renewedUntil = Timestamp.fromMillis(expiresAt.toMillis() + 30 * 86400000);
  const race = await Promise.allSettled([
    approval("renewal-a", renewalId, renewedUntil),
    approval("renewal-b", renewalId, renewedUntil),
  ]);
  if (race.filter((result) => result.status === "fulfilled").length !== 1) {
    throw new Error("Somente uma aprovação simultânea deve consumir o Pix");
  }
  const subscription = await getDoc(doc(student, "subscriptions/student"));
  if (subscription.data()?.expiresAt.toMillis() !== renewedUntil.toMillis()) {
    throw new Error("A assinatura deve ser renovada uma única vez");
  }
  await assertSucceeds(setDoc(doc(student, "users/student/missions", m.id), m));
  await assertFails(
    getDoc(
      doc(
        env.authenticatedContext("stranger").firestore(),
        "paymentRequests/valid",
      ),
    ),
  );
  await assertFails(
    updateDoc(doc(admin, "paymentRequests/valid"), {
      status: "rejected",
      reviewedBy: "operator",
      reviewedAt: serverTimestamp(),
    }),
  );
});
it("reserva a administração exclusivamente ao proprietário, mesmo com outro documento de admin", async () => {
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "admins/other-admin"), {
      granted: true,
    });
  });
  const other = env
    .authenticatedContext("other-admin", { email: "other@example.com" })
    .firestore();
  await assertFails(
    updateDoc(doc(other, "billing/config"), { priceCents: 100 }),
  );
  await assertFails(getDoc(doc(other, "paymentRequests/valid")));
  const ungranted = env
    .authenticatedContext("new-owner", {
      email: "getuliopedromoreirafilho@gmail.com",
    })
    .firestore();
  await assertFails(
    updateDoc(doc(ungranted, "billing/config"), { priceCents: 100 }),
  );
});
it("persiste os 40 processos, bloqueia salto e reescrita de registros anteriores", async () => {
  const { recordValues, enterprisePlan, completeStage } =
    await import("./fixtures/enterprise");
  const { saveProcessRecord } = await import("../src/domain/mission");
  await env.withSecurityRulesDisabled(async (context) => {
    await updateDoc(doc(context.firestore(), "billing/config"), {
      enabled: false,
    });
  });
  const db = env.authenticatedContext("enterprise").firestore();
  let m = {
    ...createMission({ ...defaults, routePlan: enterprisePlan }),
    revision: 1,
  };
  const ref = doc(db, "users/enterprise/missions", m.id);
  await assertSucceeds(setDoc(ref, m));
  await assertFails(updateDoc(ref, { schemaVersion: 1, revision: 2 }));
  await assertFails(updateDoc(ref, { step: 2, revision: 2 }));
  for (let step = 0; step < 40; step++) {
    m = {
      ...saveProcessRecord(m, recordValues(step)),
      revision: m.revision + 1,
    };
    await assertSucceeds(setDoc(ref, m));
    const next = completeStage(m);
    m = { ...next, revision: m.revision + 1 };
    await assertSucceeds(setDoc(ref, m));
    if (step === 1)
      await assertFails(
        updateDoc(ref, {
          "processRecords.0.values.company": "Alterado",
          revision: m.revision + 1,
        }),
      );
  }
  await assertFails(updateDoc(ref, { step: 0, revision: m.revision + 1 }));
});
it("permite replanejamento antes da saída, preserva registros e bloqueia retorno após a partida", async () => {
  const { missionAt } = await import("./fixtures/enterprise");
  const { reopenPlanning } = await import("../src/domain/mission");
  let m = { ...missionAt(24), revision: 1 };
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "users/replan/missions", m.id), m);
  });
  const db = env.authenticatedContext("replan").firestore();
  const ref = doc(db, "users/replan/missions", m.id);
  const rewind = { ...reopenPlanning(m, 9), revision: 2 };
  await assertFails(
    setDoc(ref, {
      ...rewind,
      processRecords: {
        ...rewind.processRecords,
        "0": {
          values: { company: "Fraude", contact: "Outro" },
          savedAt: new Date().toISOString(),
        },
      },
    }),
  );
  await assertSucceeds(setDoc(ref, rewind));
  m = { ...missionAt(25), id: m.id, revision: 3 };
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "users/replan/missions", m.id), m);
  });
  await assertFails(setDoc(ref, { ...rewind, revision: 4 }));
});
it("garante teste de 72 horas no servidor e impede repetir, apagar ou estender o período", async () => {
  const { serverTimestamp, Timestamp, deleteDoc } =
    await import("firebase/firestore");
  const db = env.authenticatedContext("trial-user").firestore();
  const ref = doc(db, "trials/trial-user");
  const m = { ...createMission(defaults), revision: 1 };
  await assertFails(setDoc(doc(db, "users/trial-user/missions", m.id), m));
  await assertFails(
    setDoc(ref, { startedAt: Timestamp.fromMillis(Date.now() + 86400000) }),
  );
  await assertSucceeds(setDoc(ref, { startedAt: serverTimestamp() }));
  await assertSucceeds(setDoc(doc(db, "users/trial-user/missions", m.id), m));
  await assertFails(updateDoc(ref, { startedAt: serverTimestamp() }));
  await assertFails(deleteDoc(ref));
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "trials/trial-user"), {
      startedAt: Timestamp.fromMillis(Date.now() - 4 * 86400000),
    });
  });
  await assertFails(
    updateDoc(doc(db, "users/trial-user/missions", m.id), { revision: 2 }),
  );
});
it("preserva modalidade, dificuldade e quantidade planejada durante a missão", async () => {
  const { enterprisePlan } = await import("./fixtures/enterprise");
  const db = env.authenticatedContext("enterprise").firestore();
  const m = {
    ...createMission({ ...defaults, routePlan: enterprisePlan }, 2, {
      mode: "transport",
      expectedPackages: 100,
    }),
    revision: 1,
  };
  const ref = doc(db, "users/enterprise/missions", m.id);
  await assertSucceeds(setDoc(ref, m));
  await assertFails(updateDoc(ref, { mode: "complete", revision: 2 }));
  await assertFails(
    updateDoc(ref, { "input.difficulty": "Avançada", revision: 2 }),
  );
  await assertFails(updateDoc(ref, { expectedPackages: 99, revision: 2 }));
  await assertFails(
    setDoc(doc(db, "users/enterprise/missions/invalid-transport"), {
      ...m,
      id: "invalid-transport",
      step: 0,
    }),
  );
});
it("permite cancelamento pelo aluno, bloqueia novas aprovações e mantém acesso já pago", async () => {
  const { serverTimestamp, Timestamp, writeBatch } =
    await import("firebase/firestore");
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "subscriptions/cancel-user"), {
      expiresAt: Timestamp.fromMillis(Date.now() + 86400000),
      paymentId: "old-paid",
      updatedAt: Timestamp.now(),
    });
    await setDoc(doc(context.firestore(), "paymentRequests/cancel-pending"), {
      uid: "cancel-user",
      status: "pending",
    });
    await setDoc(doc(context.firestore(), "paymentRequests/cancel-stale"), {
      uid: "cancel-user",
      status: "pending",
    });
  });
  const db = env
    .authenticatedContext("cancel-user", { email: "cancel@example.com" })
    .firestore();
  const admin = env
    .authenticatedContext("operator", {
      email: "getuliopedromoreirafilho@gmail.com",
    })
    .firestore();
  const batch = writeBatch(db);
  batch.set(doc(db, "subscriptionPreferences/cancel-user"), {
    canceled: true,
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, "paymentRequests/cancel-pending"), {
    status: "canceled",
    reviewedBy: "cancel-user",
    reviewedAt: serverTimestamp(),
  });
  await assertSucceeds(batch.commit());
  await assertFails(
    updateDoc(doc(admin, "paymentRequests/cancel-stale"), {
      status: "approved",
      reviewedBy: "operator",
      reviewedAt: serverTimestamp(),
    }),
  );
  const m = { ...createMission(defaults), revision: 1 };
  await assertSucceeds(setDoc(doc(db, "users/cancel-user/missions", m.id), m));
  await assertFails(
    setDoc(doc(db, "subscriptionPreferences/another"), {
      canceled: true,
      updatedAt: serverTimestamp(),
    }),
  );
  await assertSucceeds(
    setDoc(doc(db, "subscriptionPreferences/cancel-user"), {
      canceled: false,
      updatedAt: serverTimestamp(),
    }),
  );
});
it("permite ao proprietário gerenciar alunos e mantém histórico e permissões privados", async () => {
  const { getDocs, collection, serverTimestamp, Timestamp } =
    await import("firebase/firestore");
  const admin = env
    .authenticatedContext("operator", {
      email: "getuliopedromoreirafilho@gmail.com",
    })
    .firestore();
  const student = env
    .authenticatedContext("override-user", { email: "override@example.com" })
    .firestore();
  const ref = doc(student, "userAccess/override-user");
  const access = {
    blocked: false,
    manualExpiresAt: Timestamp.fromMillis(Date.now() + 86400000),
    reason: "Treinamento da equipe",
    updatedBy: "operator",
    updatedAt: serverTimestamp(),
  };
  await assertFails(setDoc(ref, { ...access, updatedBy: "override-user" }));
  await assertSucceeds(setDoc(doc(admin, "userAccess/override-user"), access));
  const m = { ...createMission(defaults), revision: 1 };
  await assertSucceeds(
    setDoc(doc(student, "users/override-user/missions", m.id), m),
  );
  await assertSucceeds(
    updateDoc(doc(admin, "userAccess/override-user"), {
      blocked: true,
      updatedAt: serverTimestamp(),
    }),
  );
  await assertFails(
    updateDoc(doc(student, "users/override-user/missions", m.id), {
      revision: 2,
    }),
  );
  await assertSucceeds(
    updateDoc(doc(admin, "userAccess/override-user"), {
      blocked: false,
      manualExpiresAt: Timestamp.fromMillis(0),
      updatedAt: serverTimestamp(),
    }),
  );
  await assertFails(
    updateDoc(doc(student, "users/override-user/missions", m.id), {
      revision: 2,
    }),
  );
  await assertFails(setDoc(doc(admin, "userAccess/operator"), access));
  await assertFails(getDocs(collection(student, "users")));
  await assertSucceeds(getDocs(collection(admin, "users")));
  const audit = {
    actorUid: "operator",
    action: "access.grant",
    targetUid: "override-user",
    details: "Liberação para exercício supervisionado",
    at: serverTimestamp(),
  };
  await assertSucceeds(setDoc(doc(admin, "adminAudit/entry"), audit));
  await assertFails(
    setDoc(doc(student, "adminAudit/forged"), {
      ...audit,
      actorUid: "override-user",
    }),
  );
  await assertFails(getDoc(doc(student, "adminAudit/entry")));
  await assertFails(
    updateDoc(doc(admin, "adminAudit/entry"), { details: "Alterado" }),
  );
});
it("aplica manutenção no servidor para alunos sem impedir o administrador geral", async () => {
  const { serverTimestamp, Timestamp } = await import("firebase/firestore");
  const admin = env
    .authenticatedContext("operator", {
      email: "getuliopedromoreirafilho@gmail.com",
    })
    .firestore();
  const student = env.authenticatedContext("override-user").firestore();
  await assertSucceeds(
    setDoc(doc(admin, "userAccess/override-user"), {
      blocked: false,
      manualExpiresAt: Timestamp.fromMillis(Date.now() + 86400000),
      reason: "Liberação supervisionada",
      updatedAt: serverTimestamp(),
      updatedBy: "operator",
    }),
  );
  const platform = {
    maintenance: true,
    supportEmail: "suporte@example.com",
    updatedBy: "operator",
    updatedAt: serverTimestamp(),
  };
  await assertFails(
    setDoc(doc(student, "platform/config"), {
      ...platform,
      updatedBy: "override-user",
    }),
  );
  await assertSucceeds(setDoc(doc(admin, "platform/config"), platform));
  const blocked = { ...createMission(defaults), revision: 1 };
  await assertFails(
    setDoc(doc(student, "users/override-user/missions", blocked.id), blocked),
  );
  const own = { ...createMission(defaults), revision: 1 };
  await assertSucceeds(
    setDoc(doc(admin, "users/operator/missions", own.id), own),
  );
  await assertSucceeds(
    updateDoc(doc(admin, "platform/config"), {
      maintenance: false,
      updatedAt: serverTimestamp(),
    }),
  );
  await assertSucceeds(
    setDoc(doc(student, "users/override-user/missions", blocked.id), blocked),
  );
});
it("rejeita números substituídos por texto, booleano, lista ou mapa", async () => {
  const db = env.authenticatedContext("alice").firestore();
  for (const value of ["100", false, [], {}, null]) {
    const m = {
      ...createMission(defaults),
      revision: 1,
      input: { ...defaults, freight: value },
    };
    await assertFails(setDoc(doc(db, "users/alice/missions", m.id), m));
  }
});

it("exclui perfil em lote mantendo bloqueio e impede retorno e aprovação de Pix", async () => {
  const { writeBatch, Timestamp, serverTimestamp } = await import("firebase/firestore");
  const uid = "deleted-student";
  await env.withSecurityRulesDisabled(async (context) => {
    const store = context.firestore();
    await setDoc(doc(store, "users", uid), { name: "Aluno", email: "deleted@example.com", createdAt: new Date().toISOString() });
    await setDoc(doc(store, "paymentRequests/deleted-pending"), { uid, status: "pending" });
    await setDoc(doc(store, "trials", uid), { startedAt: Timestamp.now() });
  });
  const admin = env.authenticatedContext("operator", { email: "getuliopedromoreirafilho@gmail.com" }).firestore();
  const student = env.authenticatedContext(uid, { email: "deleted@example.com" }).firestore();
  const batch = writeBatch(admin);
  batch.delete(doc(admin, "users", uid));
  batch.delete(doc(admin, "subscriptions", uid));
  batch.delete(doc(admin, "subscriptionPreferences", uid));
  batch.set(doc(admin, "userAccess", uid), {
    blocked: true, manualExpiresAt: Timestamp.fromMillis(0), reason: "Exclusão solicitada", updatedBy: "operator", updatedAt: serverTimestamp(),
  });
  await assertSucceeds(batch.commit());
  await assertFails(setDoc(doc(student, "users", uid), { name: "Aluno", email: "deleted@example.com", createdAt: new Date().toISOString() }));
  await assertFails(setDoc(doc(student, "users", uid, "missions", "new"), { ...createMission(defaults, 1), id: "new", revision: 1 }));
  await assertFails(updateDoc(doc(admin, "paymentRequests/deleted-pending"), { status: "approved", reviewedBy: "operator", reviewedAt: serverTimestamp() }));
  await assertFails(setDoc(doc(student, "userAccess", uid), { blocked: false }));
});
it("permite desativar cobrança sem exigir chave Pix e rejeita contratação desativada", async () => {
  const { serverTimestamp } = await import("firebase/firestore");
  const admin = env.authenticatedContext("operator", { email: "getuliopedromoreirafilho@gmail.com" }).firestore();
  await assertSucceeds(setDoc(doc(admin, "billing/config"), { enabled: false, name: "Mensal", priceCents: 0, days: 30, pixKey: "", recipient: "" }));
  const student = env.authenticatedContext("no-charge", { email: "no-charge@example.com" }).firestore();
  await assertFails(setDoc(doc(student, "paymentRequests/disabled"), { uid: "no-charge", email: "no-charge@example.com", status: "pending", priceCents: 0, days: 30, planName: "Mensal", payerName: "Aluno", reference: "E123", createdAt: serverTimestamp() }));
});

it("restringe a atribuição de trilhas ao gestor e preserva a trilha da missão", async () => {
  const { serverTimestamp, deleteDoc } = await import("firebase/firestore");
  const uid = "track-student";
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "admins/track-manager"), { granted: true });
    await setDoc(doc(context.firestore(), "users", uid), {
      name: "Aluno", email: "trilha@example.com", createdAt: new Date().toISOString(),
    });
    await setDoc(doc(context.firestore(), "trials", uid), {
      startedAt: (await import("firebase/firestore")).Timestamp.now(),
    });
  });
  const manager = env.authenticatedContext("track-manager", {
    email: "getuliopedromoreirafilho@gmail.com",
  }).firestore();
  const student = env.authenticatedContext(uid).firestore();
  const stranger = env.authenticatedContext("other-track-student").firestore();
  const assignment = (database: typeof student) => doc(database, "trainingAssignments", uid);
  const value = { track: "driver", updatedBy: "track-manager", updatedAt: serverTimestamp() };
  await assertFails(setDoc(assignment(student), value));
  await assertFails(setDoc(assignment(manager), { ...value, track: "unknown" }));
  await assertSucceeds(setDoc(assignment(manager), value));
  await assertSucceeds(getDoc(assignment(student)));
  await assertFails(getDoc(assignment(stranger)));
  await assertFails(deleteDoc(assignment(student)));

  const mission = { ...createMission(defaults, 2, { track: "driver" }), revision: 1 };
  const ref = doc(student, "users", uid, "missions", mission.id);
  await assertSucceeds(setDoc(ref, mission));
  await assertFails(updateDoc(ref, { track: "leader", revision: 2 }));
  await assertSucceeds(updateDoc(ref, { checks: { "0:0": true }, revision: 2 }));
  await assertSucceeds(deleteDoc(assignment(manager)));
  await assertSucceeds(getDoc(ref));
});
