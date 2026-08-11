import nodemailer from "nodemailer";

type PaidOrder = {
  orderId: string;
  email: string;
  customerName: string;
  format: "pdf" | "print";
  childName: string;
  theme: string;
  language: string;
  phone?: string;
  locker?: string;
};

function transport() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASSWORD;
  if (!user || !pass) return null;
  return nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
}

export async function sendPaidOrderEmails(order: PaidOrder) {
  const sender = transport();
  if (!sender) return { configured: false };
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER!;
  const admin = process.env.ADMIN_ORDER_EMAIL || "dreambooks.ee@gmail.com";
  const total = order.format === "pdf" ? "€7.99" : "€19.99";
  const adminText = [
    `Оплачен заказ ${order.orderId}`,
    `Формат: ${order.format}`,
    `Сумма: ${total}`,
    `Клиент: ${order.customerName} <${order.email}>`,
    `Ребёнок: ${order.childName}`,
    `Тема: ${order.theme}`,
    order.phone ? `Телефон: ${order.phone}` : "",
    order.locker ? `Пакомат: ${order.locker}` : "",
  ].filter(Boolean).join("\n");
  const customerText = order.format === "pdf"
    ? `Спасибо за оплату! Мы начали создавать персональную раскраску для ${order.childName}. Когда 24 страницы и PDF будут готовы, защищённая ссылка придёт на этот адрес.`
    : `Спасибо за оплату! Мы начали создавать печатную персональную раскраску для ${order.childName}. После подготовки книги вы получите подтверждение отправки в выбранный пакомат Unisend.`;
  await Promise.all([
    sender.sendMail({ from, to: admin, subject: `DreamBooks: оплачен заказ ${order.orderId}`, text: adminText }),
    sender.sendMail({ from, to: order.email, subject: "DreamBooks — оплата получена", text: customerText }),
  ]);
  return { configured: true };
}
