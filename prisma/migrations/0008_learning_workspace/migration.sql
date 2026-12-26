ALTER TABLE "Application" ADD COLUMN "notifiedAt" TIMESTAMP(3);
ALTER TABLE "Submission" ADD COLUMN "agentReviewAllowed" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "SubmissionFeedback" ADD COLUMN "agentVersionId" TEXT;
CREATE TABLE "ReviewKey" (
  "userId" TEXT NOT NULL PRIMARY KEY REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "digest" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "ReviewKey_digest_key" ON "ReviewKey"("digest");

CREATE TABLE "AdminPasskey" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "publicKey" BYTEA NOT NULL,
  "counter" BIGINT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "AdminPasskey_userId_idx" ON "AdminPasskey"("userId");

CREATE TABLE "LessonProgress" (
  "enrollmentId" TEXT NOT NULL REFERENCES "Enrollment"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "moduleId" TEXT NOT NULL REFERENCES "Module"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "step" INTEGER NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("enrollmentId", "moduleId")
);
