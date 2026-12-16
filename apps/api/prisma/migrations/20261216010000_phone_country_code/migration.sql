UPDATE "users" SET "phone" = '+55' || "phone" WHERE "phone" ~ '^[0-9]{11}$';
