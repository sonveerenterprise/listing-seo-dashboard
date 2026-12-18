import { permanentRedirect } from "next/navigation";

/** The paste-a-listing check was removed: every check starts from an ASIN now. */
export default function Check() {
  permanentRedirect("/");
}
