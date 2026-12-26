// Only internal destinations produced by school screens survive an auth round trip.
// Preserve a notification target in the query as URL fragments never reach the server.
const id = /^[a-zA-Z0-9_-]{1,128}$/;
const validId = (value: unknown): value is string => typeof value === "string" && id.test(value);

export function applicationPath(application?: unknown, state?: unknown) {
  if (validId(application)) return "/admin/applications?application=" + application + "#application-" + application;
  return "/admin/applications" + (state === "missing" ? "?state=missing" : "");
}

export function moduleReviewPath(moduleId: unknown, submission?: unknown) {
  if (!validId(moduleId)) return "/admin/review";
  return (
    "/admin/modules/" +
    moduleId +
    (validId(submission) ? "?submission=" + submission + "#work-" + submission : "#works")
  );
}

export function adminDestination(input: unknown) {
  if (typeof input !== "string" || input.length > 420 || /[\s\\]/.test(input)) return "/admin";
  if (
    /^\/admin\/(?:settings|review|students|analytics|groups(?:\/new)?|applications(?:\?state=missing)?|modules\/new)$/.test(
      input,
    )
  )
    return input;
  if (/^\/admin\/preview\/[A-Z_]{1,32}\/[1-5]$/.test(input)) return input;
  const request = input.match(/^\/admin\/applications\?application=([a-zA-Z0-9_-]{1,128})#application-\1$/);
  if (request) return applicationPath(request[1]);
  const work = input.match(
    /^\/admin\/modules\/([a-zA-Z0-9_-]{1,128})(?:#works|\?submission=([a-zA-Z0-9_-]{1,128})#work-\2)$/,
  );
  if (work) return moduleReviewPath(work[1], work[2]);
  return "/admin";
}

export function adminSignIn(input?: unknown) {
  const destination = adminDestination(input);
  return destination === "/admin" ? "/admin/login" : "/admin/login?next=" + encodeURIComponent(destination);
}
