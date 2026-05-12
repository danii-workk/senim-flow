type OpenApiServer = {
  url: string;
  description: string;
};

function buildJsonContent(schema: Record<string, unknown>, example?: unknown) {
  return {
    "application/json": {
      schema,
      ...(example ? { example } : {}),
    },
  };
}

const objectRef = { type: "object" } as const;
const stringRef = { type: "string" } as const;

export function buildOpenApiSpec(servers: OpenApiServer[]) {
  return {
    openapi: "3.1.0",
    info: {
      title: "Senim Flow API",
      version: "1.0.0-beta",
      description:
        "OpenAPI-спецификация серверной части Senim Flow: auth, dashboard, customers, orders, team, inbox, support и webhook-ready маршруты.",
    },
    servers,
    tags: [
      { name: "System", description: "Системные и сетевые маршруты сервера" },
      { name: "Auth", description: "Вход, сессия и logout" },
      { name: "Dashboard", description: "Bootstrap и сводная аналитика" },
      { name: "Activity", description: "Audit log и история действий команды" },
      { name: "Customers", description: "Клиенты, карточки и удаление из базы" },
      { name: "Orders", description: "Заказы и их статусы" },
      { name: "Inbox", description: "Командные диалоги и intake входящих сообщений" },
      { name: "Team", description: "Управление командой магазина" },
      { name: "Support", description: "Support desk и клиентский портал" },
      { name: "Webhooks", description: "Webhook-ready маршруты внешних каналов" },
    ],
    paths: {
      "/api/health": {
        get: {
          tags: ["System"],
          summary: "Проверка состояния сервера",
          responses: {
            "200": {
              description: "Сервер и база доступны",
              content: buildJsonContent(
                {
                  type: "object",
                  properties: {
                    ok: { type: "boolean" },
                    service: stringRef,
                    version: stringRef,
                    timestamp: { type: "string", format: "date-time" },
                    database: stringRef,
                  },
                },
                {
                  ok: true,
                  service: "senim-flow",
                  version: "1.0.0-beta",
                  timestamp: "2026-04-19T10:00:00.000Z",
                  database: "ok",
                },
              ),
            },
          },
        },
      },
      "/api/server-info": {
        get: {
          tags: ["System"],
          summary: "Сетевые адреса и документация",
          responses: {
            "200": {
              description: "Информация о доступе по IP",
              content: buildJsonContent({
                type: "object",
                properties: {
                  host: stringRef,
                  baseUrl: stringRef,
                  openApiUrl: stringRef,
                  docsUrl: stringRef,
                  lanUrls: { type: "array", items: stringRef },
                },
              }),
            },
          },
        },
      },
      "/api/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Вход в Senim Flow",
          requestBody: {
            required: true,
            content: buildJsonContent(
              {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email" },
                  password: stringRef,
                },
              },
              { email: "founder@senimflow.kz", password: "SenimFlow2026!" },
            ),
          },
          responses: {
            "200": { description: "Успешный вход" },
            "401": { description: "Неверные данные" },
          },
        },
      },
      "/api/auth/session": {
        get: {
          tags: ["Auth"],
          summary: "Текущая сессия",
          responses: {
            "200": {
              description: "Активная сессия пользователя",
              content: buildJsonContent({
                type: "object",
                properties: {
                  user: {
                    type: "object",
                    properties: {
                      id: stringRef,
                      actorId: stringRef,
                      actorName: stringRef,
                      actorType: { type: "string", enum: ["user", "team"] },
                      email: stringRef,
                      storeName: stringRef,
                      role: { type: "string", enum: ["ADMIN", "MANAGER", "SELLER"] },
                      profitMarginPercent: { type: "number" },
                      monthlyProfitGoal: { type: "number" },
                    },
                  },
                },
              }),
            },
          },
        },
      },
      "/api/bootstrap": {
        get: {
          tags: ["Dashboard"],
          summary: "Полная загрузка рабочего пространства",
          responses: {
            "200": {
              description: "Основные данные seller dashboard",
              content: buildJsonContent({
                type: "object",
                properties: {
                  user: objectRef,
                  customers: { type: "array", items: objectRef },
                  orders: { type: "array", items: objectRef },
                  analytics: objectRef,
                  integracii: { type: "array", items: objectRef },
                  napominki: { type: "array", items: objectRef },
                  kasaniya: { type: "array", items: objectRef },
                  obrasheniya: { type: "array", items: objectRef },
                  inboxThreads: { type: "array", items: objectRef },
                  teamMembers: { type: "array", items: objectRef },
                  auditLogs: { type: "array", items: objectRef },
                },
              }),
            },
          },
        },
      },
      "/api/activity": {
        get: {
          tags: ["Activity"],
          summary: "Лента аудита и действий команды",
          responses: {
            "200": {
              description: "Последние действия команды и системы по магазину",
              content: buildJsonContent({
                type: "object",
                properties: {
                  auditLogs: { type: "array", items: objectRef },
                },
              }),
            },
          },
        },
      },
      "/api/analytics": {
        get: {
          tags: ["Dashboard"],
          summary: "Сводная аналитика магазина",
          responses: {
            "200": {
              description: "Актуальный snapshot аналитики",
              content: buildJsonContent({
                type: "object",
                properties: {
                  analytics: objectRef,
                },
              }),
            },
          },
        },
      },
      "/api/customers": {
        get: {
          tags: ["Customers"],
          summary: "Список активных клиентов",
          parameters: [
            { name: "query", in: "query", schema: stringRef },
            { name: "source", in: "query", schema: stringRef },
          ],
          responses: {
            "200": {
              description: "Клиентская база",
              content: buildJsonContent({
                type: "object",
                properties: {
                  customers: { type: "array", items: objectRef },
                },
              }),
            },
          },
        },
        post: {
          tags: ["Customers"],
          summary: "Создать клиента",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              required: ["name", "source", "preferredContact"],
              properties: {
                name: stringRef,
                phone: stringRef,
                source: stringRef,
                preferredContact: stringRef,
                city: stringRef,
                segment: stringRef,
                vip: { type: "boolean" },
                tags: { oneOf: [{ type: "string" }, { type: "array", items: stringRef }] },
                note: stringRef,
              },
            }),
          },
          responses: {
            "200": { description: "Клиент создан" },
          },
        },
        patch: {
          tags: ["Customers"],
          summary: "Обновить клиента",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              required: ["id", "name"],
              properties: {
                id: stringRef,
                name: stringRef,
                phone: stringRef,
                source: stringRef,
                preferredContact: stringRef,
                city: stringRef,
                segment: stringRef,
                vip: { type: "boolean" },
                tags: { oneOf: [{ type: "string" }, { type: "array", items: stringRef }] },
                note: stringRef,
              },
            }),
          },
          responses: {
            "200": { description: "Клиент обновлен" },
          },
        },
        delete: {
          tags: ["Customers"],
          summary: "Удалить клиента из базы данных",
          parameters: [{ name: "id", in: "query", required: true, schema: stringRef }],
          responses: {
            "200": {
              description: "Клиент удален из базы данных, связанные записи обработаны",
              content: buildJsonContent({
                type: "object",
                properties: {
                  ok: { type: "boolean" },
                  id: stringRef,
                  detachedOrders: { type: "number" },
                  detachedFollowUps: { type: "number" },
                  deletedTouchpoints: { type: "number" },
                  detachedTickets: { type: "number" },
                  detachedInboxThreads: { type: "number" },
                },
              }),
            },
          },
        },
      },
      "/api/orders": {
        get: {
          tags: ["Orders"],
          summary: "Список заказов",
          parameters: [
            { name: "query", in: "query", schema: stringRef },
            { name: "status", in: "query", schema: stringRef },
            { name: "channel", in: "query", schema: stringRef },
            { name: "sort", in: "query", schema: stringRef },
          ],
          responses: {
            "200": {
              description: "Заказы магазина",
              content: buildJsonContent({
                type: "object",
                properties: {
                  orders: { type: "array", items: objectRef },
                },
              }),
            },
          },
        },
        post: {
          tags: ["Orders"],
          summary: "Создать заказ",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              properties: {
                customer: stringRef,
                channel: stringRef,
                item: stringRef,
                amount: { type: "number" },
                status: stringRef,
                note: stringRef,
              },
            }),
          },
          responses: {
            "200": { description: "Заказ создан" },
          },
        },
        patch: {
          tags: ["Orders"],
          summary: "Обновить заказ",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              properties: {
                id: stringRef,
                customer: stringRef,
                channel: stringRef,
                item: stringRef,
                amount: { type: "number" },
                status: stringRef,
                note: stringRef,
              },
            }),
          },
          responses: {
            "200": { description: "Заказ обновлен" },
          },
        },
      },
      "/api/inbox": {
        get: {
          tags: ["Inbox"],
          summary: "Список командных диалогов",
          responses: {
            "200": {
              description: "Лента inbox threads",
              content: buildJsonContent({
                type: "object",
                properties: {
                  threads: { type: "array", items: objectRef },
                },
              }),
            },
          },
        },
        post: {
          tags: ["Inbox"],
          summary: "Ответить в диалог команды",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              required: ["threadId", "body"],
              properties: {
                threadId: stringRef,
                body: stringRef,
              },
            }),
          },
          responses: {
            "200": {
              description: "Диалог обновлен после ответа",
              content: buildJsonContent({
                type: "object",
                properties: {
                  thread: objectRef,
                },
              }),
            },
          },
        },
        patch: {
          tags: ["Inbox"],
          summary: "Изменить статус или роль диалога",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              required: ["threadId"],
              properties: {
                threadId: stringRef,
                status: { type: "string", enum: ["OPEN", "WAITING_CLIENT", "CLOSED"] },
                assignedRole: { type: "string", enum: ["ADMIN", "MANAGER", "SELLER"] },
                markRead: { type: "boolean" },
              },
            }),
          },
          responses: {
            "200": {
              description: "Диалог обновлен",
              content: buildJsonContent({
                type: "object",
                properties: {
                  thread: objectRef,
                },
              }),
            },
          },
        },
      },
      "/api/inbox/intake": {
        post: {
          tags: ["Inbox"],
          summary: "Принять входящее сообщение в inbox",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              required: ["channel", "message"],
              properties: {
                storeEmail: stringRef,
                channel: stringRef,
                customerName: stringRef,
                customerPhone: stringRef,
                orderId: stringRef,
                message: stringRef,
                source: stringRef,
                assignedRole: { type: "string", enum: ["ADMIN", "MANAGER", "SELLER"] },
                subject: stringRef,
              },
            }),
          },
          responses: {
            "200": {
              description: "Новый или обновленный inbox thread",
              content: buildJsonContent({
                type: "object",
                properties: {
                  thread: objectRef,
                },
              }),
            },
          },
        },
      },
      "/api/team": {
        get: {
          tags: ["Team"],
          summary: "Список участников команды",
          responses: {
            "200": {
              description: "Команда магазина",
              content: buildJsonContent({
                type: "object",
                properties: {
                  teamMembers: { type: "array", items: objectRef },
                },
              }),
            },
          },
        },
        post: {
          tags: ["Team"],
          summary: "Добавить участника команды",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              required: ["name", "email", "role", "password"],
              properties: {
                name: stringRef,
                email: { type: "string", format: "email" },
                role: { type: "string", enum: ["MANAGER", "SELLER"] },
                password: stringRef,
              },
            }),
          },
          responses: {
            "200": {
              description: "Участник команды создан",
              content: buildJsonContent({
                type: "object",
                properties: {
                  teamMember: objectRef,
                },
              }),
            },
          },
        },
        patch: {
          tags: ["Team"],
          summary: "Обновить участника команды",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              required: ["id", "name", "email", "role"],
              properties: {
                id: stringRef,
                name: stringRef,
                email: { type: "string", format: "email" },
                role: { type: "string", enum: ["MANAGER", "SELLER"] },
                password: stringRef,
              },
            }),
          },
          responses: {
            "200": {
              description: "Участник команды обновлен",
              content: buildJsonContent({
                type: "object",
                properties: {
                  teamMember: objectRef,
                },
              }),
            },
          },
        },
        delete: {
          tags: ["Team"],
          summary: "Удалить участника команды",
          parameters: [{ name: "id", in: "query", required: true, schema: stringRef }],
          responses: {
            "200": {
              description: "Участник удален",
              content: buildJsonContent({
                type: "object",
                properties: {
                  ok: { type: "boolean" },
                  id: stringRef,
                },
              }),
            },
          },
        },
      },
      "/api/admin/tickets": {
        get: {
          tags: ["Support"],
          summary: "Очередь обращений администратора",
          responses: {
            "200": {
              description: "Support desk с историей reply",
              content: buildJsonContent({
                type: "object",
                properties: {
                  obrasheniya: { type: "array", items: objectRef },
                },
              }),
            },
          },
        },
        patch: {
          tags: ["Support"],
          summary: "Обновить обращение и добавить reply",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              required: ["id"],
              properties: {
                id: stringRef,
                status: stringRef,
                priority: stringRef,
                internalNote: stringRef,
                replyMessage: stringRef,
              },
            }),
          },
          responses: {
            "200": {
              description: "Обращение обновлено",
              content: buildJsonContent({
                type: "object",
                properties: {
                  obrashenie: objectRef,
                },
              }),
            },
          },
        },
      },
      "/api/client/lookup": {
        post: {
          tags: ["Support"],
          summary: "Поиск заказа клиентом",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              properties: {
                orderId: stringRef,
                phone: stringRef,
              },
            }),
          },
          responses: {
            "200": { description: "Найден заказ и его статус" },
          },
        },
      },
      "/api/client/tickets": {
        post: {
          tags: ["Support"],
          summary: "Создать обращение из клиентского портала",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              properties: {
                orderId: stringRef,
                contactName: stringRef,
                contactPhone: stringRef,
                contactEmail: stringRef,
                subject: stringRef,
                message: stringRef,
                priority: stringRef,
              },
            }),
          },
          responses: {
            "200": { description: "Обращение создано" },
          },
        },
      },
      "/api/client/ticket-status": {
        post: {
          tags: ["Support"],
          summary: "Проверка статуса обращения",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              properties: {
                requestId: stringRef,
                phone: stringRef,
              },
            }),
          },
          responses: {
            "200": { description: "Статус обращения и reply history" },
          },
        },
      },
      "/api/webhooks/whatsapp": {
        post: {
          tags: ["Webhooks"],
          summary: "Webhook-ready прием WhatsApp сообщения",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              required: ["storeEmail", "message"],
              properties: {
                storeEmail: { type: "string", format: "email" },
                customerName: stringRef,
                customerPhone: stringRef,
                message: stringRef,
                orderId: stringRef,
              },
            }),
          },
          responses: {
            "200": {
              description: "Сообщение принято в inbox",
              content: buildJsonContent({
                type: "object",
                properties: {
                  thread: objectRef,
                },
              }),
            },
          },
        },
      },
      "/api/webhooks/instagram": {
        post: {
          tags: ["Webhooks"],
          summary: "Webhook-ready прием Instagram сообщения",
          requestBody: {
            required: true,
            content: buildJsonContent({
              type: "object",
              required: ["storeEmail", "message"],
              properties: {
                storeEmail: { type: "string", format: "email" },
                customerName: stringRef,
                customerPhone: stringRef,
                message: stringRef,
                orderId: stringRef,
              },
            }),
          },
          responses: {
            "200": {
              description: "Сообщение принято в inbox",
              content: buildJsonContent({
                type: "object",
                properties: {
                  thread: objectRef,
                },
              }),
            },
          },
        },
      },
    },
  };
}
