-- CreateTable
CREATE TABLE "MeetingMinutes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "meetingDate" DATETIME,
    "attendees" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "discussion" TEXT NOT NULL,
    "decisions" TEXT NOT NULL,
    "actionItems" TEXT NOT NULL,
    "rawTranscript" TEXT,
    "firefliesId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "MeetingMinutes_firefliesId_key" ON "MeetingMinutes"("firefliesId");
