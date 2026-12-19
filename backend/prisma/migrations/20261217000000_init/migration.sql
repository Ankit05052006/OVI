-- CreateTable
CREATE TABLE "SyncSpace" (
    "id" TEXT NOT NULL,
    "authHash" TEXT NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 0,
    "ciphertext" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SyncSpace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PushDevice" (
    "id" TEXT NOT NULL,
    "spaceId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PushDevice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SyncSpace_authHash_key" ON "SyncSpace"("authHash");

-- CreateIndex
CREATE UNIQUE INDEX "PushDevice_token_key" ON "PushDevice"("token");

-- CreateIndex
CREATE INDEX "PushDevice_spaceId_idx" ON "PushDevice"("spaceId");

-- AddForeignKey
ALTER TABLE "PushDevice" ADD CONSTRAINT "PushDevice_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "SyncSpace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
