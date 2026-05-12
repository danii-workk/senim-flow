export type InboxRoutingRole = "ADMIN" | "MANAGER" | "SELLER";
export type InboxRoutingChannel = "Instagram" | "WhatsApp" | "Kaspi" | "Telegram";
export type InboxRoutingStatus = "OPEN" | "WAITING_CLIENT" | "CLOSED";
export type InboxIntent =
  | "payment"
  | "return"
  | "delivery"
  | "support"
  | "new-order"
  | "generic";

export type QuickReplyTemplate = {
  id: string;
  label: string;
  text: string;
};

const intentLabels: Record<InboxIntent, string> = {
  payment: "Оплата",
  return: "Возврат",
  delivery: "Доставка",
  support: "Поддержка",
  "new-order": "Новый заказ",
  generic: "Общий вопрос",
};

function includesAny(text: string, variants: string[]) {
  return variants.some((variant) => text.includes(variant));
}

export function normalizeInboxText(value?: string | null) {
  return (value ?? "").trim().toLowerCase();
}

export function detectInboxIntent(text: string): InboxIntent {
  const normalized = normalizeInboxText(text);

  if (
    includesAny(normalized, [
      "возврат",
      "refund",
      "обмен",
      "вернуть",
      "не подош",
      "брак",
    ])
  ) {
    return "return";
  }

  if (
    includesAny(normalized, [
      "оплат",
      "kaspi",
      "кaspi",
      "payment",
      "перевод",
      "чек",
      "счет",
    ])
  ) {
    return "payment";
  }

  if (
    includesAny(normalized, [
      "доставка",
      "курьер",
      "трек",
      "track",
      "где заказ",
      "статус заказа",
      "когда отправ",
    ])
  ) {
    return "delivery";
  }

  if (
    includesAny(normalized, [
      "заказ",
      "хочу купить",
      "наличие",
      "есть ли",
      "оформить",
      "бронь",
    ])
  ) {
    return "new-order";
  }

  if (
    includesAny(normalized, [
      "помог",
      "support",
      "проблем",
      "жалоб",
      "не работает",
      "ошибка",
    ])
  ) {
    return "support";
  }

  return "generic";
}

export function getIntentLabel(intent: InboxIntent) {
  return intentLabels[intent];
}

export function pickAssignedRole(
  text: string,
  explicitRole?: InboxRoutingRole,
): InboxRoutingRole {
  if (explicitRole) return explicitRole;

  const intent = detectInboxIntent(text);
  if (intent === "payment" || intent === "return") return "MANAGER";
  if (intent === "support") return "ADMIN";
  return "SELLER";
}

export function pickThreadPriority(text: string) {
  const intent = detectInboxIntent(text);
  if (intent === "payment" || intent === "return" || intent === "support") {
    return "Высокий";
  }

  if (intent === "delivery") return "Средний";
  return "Низкий";
}

export function buildThreadSubject(
  channel: string,
  customerName: string,
  orderPublicId?: string,
) {
  const prefix = orderPublicId ? `Заказ ${orderPublicId}` : customerName || "Новый диалог";
  return `${channel} • ${prefix}`;
}

export function buildRoutingInsight(params: {
  preview: string;
  channel: InboxRoutingChannel;
  status: InboxRoutingStatus;
}) {
  const intent = detectInboxIntent(params.preview);
  const assignedRole = pickAssignedRole(params.preview);
  const priority = pickThreadPriority(params.preview);

  let note = "Диалог можно держать на линии продаж без эскалации.";
  if (intent === "payment") {
    note = "Нужен быстрый контроль оплаты и подтверждение денег в системе.";
  } else if (intent === "return") {
    note = "Нужен менеджер: это вопрос возврата или спорного кейса.";
  } else if (intent === "delivery") {
    note = "Нужно быстро дать статус доставки и следующий шаг по заказу.";
  } else if (intent === "support") {
    note = "Есть признаки эскалации. Лучше вести через admin/support поток.";
  }

  if (params.status === "WAITING_CLIENT") {
    note = "Сейчас диалог в ожидании клиента. Важно не дублировать ответ без повода.";
  }

  return {
    intent,
    intentLabel: getIntentLabel(intent),
    assignedRole,
    priority,
    note,
  };
}

export function buildQuickReplyTemplates(params: {
  channel: InboxRoutingChannel;
  status: InboxRoutingStatus;
  preview: string;
}) {
  const intent = detectInboxIntent(params.preview);
  const templates: QuickReplyTemplate[] = [];

  templates.push({
    id: "ack",
    label: "Подтвердить получение",
    text: "Приняли сообщение. Уже смотрим вопрос и вернемся с точным ответом в ближайшее время.",
  });

  if (intent === "payment") {
    templates.push({
      id: "payment-check",
      label: "Проверяем оплату",
      text: "Проверяем оплату по заказу. Как только подтверждение пройдет, сразу обновим статус и напишем вам.",
    });
  }

  if (intent === "delivery") {
    templates.push({
      id: "delivery-status",
      label: "Статус доставки",
      text: "Проверяем статус доставки по вашему заказу. Сейчас уточним движение и напишем следующий шаг.",
    });
  }

  if (intent === "return") {
    templates.push({
      id: "return-process",
      label: "Процесс возврата",
      text: "Поняли вопрос по возврату. Передаем кейс менеджеру и вернемся с точным порядком действий.",
    });
  }

  if (intent === "support") {
    templates.push({
      id: "support-escalation",
      label: "Эскалация в поддержку",
      text: "Зафиксировали проблему. Передаем ее в поддержку и вернемся с решением или сроком ответа.",
    });
  }

  if (params.status === "WAITING_CLIENT") {
    templates.push({
      id: "waiting-client",
      label: "Ждем клиента",
      text: "Мы на связи и готовы продолжить, как только вы ответите или пришлете недостающую информацию.",
    });
  }

  if (params.channel === "Instagram") {
    templates.push({
      id: "instagram-move",
      label: "Перевести в WhatsApp",
      text: "Если вам удобно, можем продолжить в WhatsApp, чтобы быстрее подтвердить заказ и отправку.",
    });
  }

  return templates.slice(0, 4);
}
