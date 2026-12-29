import Link from "next/link";
import { PageHead } from "../_parts/bits";

export default function OfficeNotFound() {
  return (
    <PageHead title="This page is not in the panel" line="It may have been deleted, or the address may be wrong.">
      <Link href="/admin" className="btn btn-blue">
        To the desk
      </Link>
    </PageHead>
  );
}
