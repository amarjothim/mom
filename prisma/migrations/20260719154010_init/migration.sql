-- CreateTable
CREATE TABLE "MeetingMinutes" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "meetingDate" TIMESTAMP(3),
    "attendees" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "discussion" TEXT NOT NULL,
    "decisions" TEXT NOT NULL,
    "actionItems" TEXT NOT NULL,
    "rawTranscript" TEXT,
    "firefliesId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MeetingMinutes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MeetingMinutes_firefliesId_key" ON "MeetingMinutes"("firefliesId");
