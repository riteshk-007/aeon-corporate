CREATE TABLE "PublicationCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PublicationCategory_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PublicationCategory_name_key" ON "PublicationCategory"("name");
-- categories already typed on existing items
INSERT INTO "PublicationCategory" ("id", "name")
SELECT 'cat_' || md5("category"), "category" FROM "Publication" WHERE "category" <> '' GROUP BY "category";
