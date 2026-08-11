import Link from "next/link";

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  const et = lang === "et";
  return (
    <main className="payment-result">
      <section>
        <span>✓</span>
        <p className="kicker">STRIPE</p>
        <h1>{et ? "Makse on vastu võetud" : "Оплата получена"}</h1>
        <p>{et ? "Alustasime sinu personaalse 24-leheküljelise värviraamatu loomist. Järgmine kiri saabub e-postile." : "Мы начали создавать персональную раскраску из 24 страниц. Следующее письмо придёт на вашу электронную почту."}</p>
        <Link className="button primary" href="/">{et ? "Tagasi DreamBooksi" : "Вернуться в DreamBooks"}</Link>
      </section>
    </main>
  );
}
