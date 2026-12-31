import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[80svh] flex-col items-start justify-center pt-24">
      <h1 className="display">Nobody Lives Here.</h1>
      <p className="mt-5 max-w-md text-lg text-stone">This page has moved or never existed. Our current homes are one step away.</p>
      <Link href="/properties" className="btn btn-dark mt-9">See all properties</Link>
    </div>
  );
}
