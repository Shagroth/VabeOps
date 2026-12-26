// Optional reading. Worked examples and all datasets in the program are original and synthetic.
export const references = {
  analyze: {
    label: "Анализ наблюдений после сессии · GOV.UK",
    href: "https://www.gov.uk/service-manual/user-research/analyse-a-research-session",
  },
  research: {
    label: "Планирование исследования · GOV.UK",
    href: "https://www.gov.uk/service-manual/user-research/plan-user-research-for-your-service",
  },
  steps: { label: "Формы в несколько этапов · W3C WAI", href: "https://www.w3.org/WAI/tutorials/forms/multi-page/" },
  keyboard: {
    label: "Управление клавиатурой · WCAG 2.2",
    href: "https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html",
  },
  spacing: {
    label: "Изменение интервалов текста · WCAG 2.2",
    href: "https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html",
  },
  nonText: {
    label: "Контраст нетекстовых элементов · WCAG 2.2",
    href: "https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html",
  },
  sampling: { label: "Выборка трассировок · OpenTelemetry", href: "https://opentelemetry.io/docs/concepts/sampling/" },
  sensitive: {
    label: "Защита чувствительных данных в телеметрии · OpenTelemetry",
    href: "https://opentelemetry.io/docs/security/handling-sensitive-data/",
  },
  architecture: {
    label: "Архитектура интеграций · MCP",
    href: "https://modelcontextprotocol.io/specification/latest/architecture",
  },
  tools: {
    label: "Проектирование инструментов агента · Anthropic",
    href: "https://www.anthropic.com/engineering/writing-tools-for-agents",
  },
  monitoring: {
    label: "Мониторинг распределённых систем · Google SRE",
    href: "https://sre.google/sre-book/monitoring-distributed-systems/",
  },
  bm25: {
    label: "Настройки лексического сходства · Elastic",
    href: "https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity",
  },
  ir: { label: "Метрики ранжирования и полноты · ir-measures", href: "https://ir-measur.es/en/latest/measures.html" },
  evals: {
    label: "Как составить набор проверок · OpenAI",
    href: "https://platform.openai.com/docs/guides/evaluation-best-practices",
  },
  structured: {
    label: "Структурированные ответы моделей · OpenAI",
    href: "https://developers.openai.com/api/docs/guides/structured-outputs/",
  },
  metrics: {
    label: "Точность и полнота классификации · Google",
    href: "https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall",
  },
  split: {
    label: "Разделение данных на выборки · Google",
    href: "https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets",
  },
  slo: {
    label: "Как задавать цели надёжности · Google SRE",
    href: "https://sre.google/sre-book/service-level-objectives/",
  },
  agentsEval: {
    label: "Как оценивать действия агента · Anthropic",
    href: "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents",
  },
  rag: { label: "Поиск документов при генерации ответа · Lewis и соавторы", href: "https://arxiv.org/abs/2005.11401" },
  rrf: {
    label: "Формула объединения рангов · Elastic",
    href: "https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion",
  },
  rerank: {
    label: "Двухэтапный поиск · Sentence Transformers",
    href: "https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html",
  },
  middle: { label: "Положение фактов в длинном контексте · Liu и соавторы", href: "https://arxiv.org/abs/2307.03172" },
  ragas: { label: "Автоматическая оценка RAG · Es и соавторы", href: "https://arxiv.org/abs/2309.15217" },
  workflows: {
    label: "Архитектуры агентов и сценариев · Anthropic",
    href: "https://www.anthropic.com/engineering/building-effective-agents",
  },
  mcp: {
    label: "Инструменты · Спецификация MCP",
    href: "https://modelcontextprotocol.io/specification/latest/server/tools",
  },
  backoff: {
    label: "Тайм-ауты, задержки и повторные попытки · AWS",
    href: "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/",
  },
  idempotency: {
    label: "Идемпотентность при повторах · AWS",
    href: "https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/",
  },
  traces: {
    label: "Устройство трассировок · OpenTelemetry",
    href: "https://opentelemetry.io/docs/concepts/signals/traces/",
  },
  canary: {
    label: "Постепенный выпуск изменений · Google SRE",
    href: "https://sre.google/workbook/canarying-releases/",
  },
  contrast: {
    label: "Контраст текста · WCAG 2.2",
    href: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html",
  },
  color: {
    label: "Информация и цвет · WCAG 2.2",
    href: "https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html",
  },
  target: {
    label: "Размер области нажатия · WCAG 2.2",
    href: "https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html",
  },
  forms: { label: "Сообщения в формах · W3C WAI", href: "https://www.w3.org/WAI/tutorials/forms/notifications/" },
  reflow: {
    label: "Перестроение страницы · WCAG 2.2",
    href: "https://www.w3.org/WAI/WCAG22/Understanding/reflow.html",
  },
  alt: { label: "Описание изображений · W3C WAI", href: "https://www.w3.org/WAI/tutorials/images/decision-tree/" },
  prototype: {
    label: "Как делать прототипы · GOV.UK",
    href: "https://www.gov.uk/service-manual/design/making-prototypes",
  },
  usability: {
    label: "Наблюдение за использованием сервиса · GOV.UK",
    href: "https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing",
  },
  focus: { label: "Видимый фокус · WCAG 2.2", href: "https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html" },
  errors: {
    label: "Как указывать на ошибки · WCAG 2.2",
    href: "https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html",
  },
  labels: { label: "Подписи полей формы · W3C WAI", href: "https://www.w3.org/WAI/tutorials/forms/labels/" },
  status: {
    label: "Доступные сообщения о состоянии · WCAG 2.2",
    href: "https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html",
  },
  hybrid: { label: "Гибридный поиск · Elastic", href: "https://www.elastic.co/docs/solutions/search/hybrid-search" },
  chunk: {
    label: "Разбиение документов · Microsoft Learn",
    href: "https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents",
  },
  acl: {
    label: "Доступ на уровне документа · Microsoft Learn",
    href: "https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview",
  },
  embedding: {
    label: "Векторное представление текста · OpenAI",
    href: "https://developers.openai.com/api/docs/guides/embeddings/",
  },
  semantic: {
    label: "Смысловой поиск · Sentence Transformers",
    href: "https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html",
  },
  schema: {
    label: "Свойства и обязательные поля · JSON Schema",
    href: "https://json-schema.org/understanding-json-schema/reference/object",
  },
  threshold: {
    label: "Порог и матрица ошибок · Google",
    href: "https://developers.google.com/machine-learning/crash-course/classification/thresholding",
  },
  latency: {
    label: "Как сокращать задержку · OpenAI",
    href: "https://developers.openai.com/api/docs/guides/latency-optimization/",
  },
  telemetry: { label: "Метрики · OpenTelemetry", href: "https://opentelemetry.io/docs/concepts/signals/metrics/" },
  http: {
    label: "Семантика HTTP, раздел 9.2.2 · IETF",
    href: "https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods",
  },
  retro: { label: "Разбор инцидентов · Google SRE", href: "https://sre.google/sre-book/postmortem-culture/" },
} as const;
