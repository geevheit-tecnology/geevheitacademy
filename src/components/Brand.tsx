import { Link } from "react-router-dom";

export function Brand() {
  return (
    <Link className="brand" to="/">
      <img
        className="brand-logo"
        src="/geevacademylog.png"
        alt=""
        width={38}
        height={38}
      />
      GeevAcademyLog
    </Link>
  );
}
