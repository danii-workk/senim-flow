import { Channel, OrderStatus } from "@prisma/client";

export function channelFromUi(value: string): Channel {
  switch (value) {
    case "Instagram":
      return "Instagram";
    case "WhatsApp":
      return "WhatsApp";
    case "Kaspi":
      return "Kaspi";
    default:
      return "Telegram";
  }
}

export function channelToUi(value: Channel) {
  return value;
}

export function orderStatusFromUi(value: string): OrderStatus {
  switch (value) {
    case "Новый":
      return "NEW";
    case "Ожидает оплату":
      return "PENDING_PAYMENT";
    case "Оплачен":
      return "PAID";
    case "В доставке":
      return "IN_DELIVERY";
    case "Завершен":
      return "COMPLETED";
    default:
      return "RETURNED";
  }
}

export function orderStatusToUi(value: OrderStatus) {
  switch (value) {
    case "NEW":
      return "Новый";
    case "PENDING_PAYMENT":
      return "Ожидает оплату";
    case "PAID":
      return "Оплачен";
    case "IN_DELIVERY":
      return "В доставке";
    case "COMPLETED":
      return "Завершен";
    case "RETURNED":
      return "Возврат";
  }
}
