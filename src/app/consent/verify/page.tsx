import { Suspense } from "react";
import ConsentVerifyPage from "./ConsentVerifyPage";

export default function VerifyPage() {
  return (
    <Suspense fallback={<p className="text-center mt-20">Loading...</p>}>
      <ConsentVerifyPage />
    </Suspense>
  );
}
