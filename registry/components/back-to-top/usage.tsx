import { BackToTop } from "./back-to-top";

export function ArticleLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main>{children}</main>
      <BackToTop />
    </>
  );
}
