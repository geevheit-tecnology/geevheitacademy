import type { User } from "firebase/auth";
import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  query,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

export async function exportAccountData(user: User) {
  if (!db) throw Error("Serviço indisponível.");
  const database = db;
  const { uid, email, displayName, emailVerified } = user;
  const accountCollections = [
    "users",
    "trials",
    "subscriptions",
    "subscriptionPreferences",
  ];
  const trainingCollections = ["missions", "results", "history"];
  const [account, training, settings, payments] = await Promise.all([
    Promise.all(
      accountCollections.map(async (name) => {
        const snapshot = await getDocFromServer(doc(database, name, uid));
        return [name, snapshot.data() ?? null] as const;
      }),
    ),
    Promise.all(
      trainingCollections.map(async (name) => {
        const snapshot = await getDocsFromServer(
          collection(database, "users", uid, name),
        );
        return [
          name,
          snapshot.docs.map((item) => ({ id: item.id, data: item.data() })),
        ] as const;
      }),
    ),
    getDocFromServer(doc(database, "users", uid, "settings", "main")),
    getDocsFromServer(
      query(collection(database, "paymentRequests"), where("uid", "==", uid)),
    ),
  ]);

  const data = {
    exportedAt: new Date().toISOString(),
    identity: { uid, email, displayName, emailVerified },
    account: Object.fromEntries(account),
    training: {
      ...Object.fromEntries(training),
      settings: settings.data() ?? null,
    },
    payments: payments.docs.map((item) => {
      const { reviewedBy, ...data } = item.data();
      return { id: item.id, data };
    }),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "geevacademylog-meus-dados.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
