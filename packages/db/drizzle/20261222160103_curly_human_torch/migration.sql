PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_memo_tags` (
	`memo_id` text NOT NULL,
	`tag_id` integer NOT NULL,
	`added_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	CONSTRAINT `fk_memo_tags_memo_id_memos_id_fk` FOREIGN KEY (`memo_id`) REFERENCES `memos`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_memo_tags_tag_id_tags_id_fk` FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_memo_tags`(`memo_id`, `tag_id`, `added_at`) SELECT `memo_id`, `tag_id`, (SELECT `created_at` FROM `memos` WHERE `memos`.`id` = `memo_tags`.`memo_id`) FROM `memo_tags`;--> statement-breakpoint
DROP TABLE `memo_tags`;--> statement-breakpoint
ALTER TABLE `__new_memo_tags` RENAME TO `memo_tags`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `memo_tags_memo_tag` ON `memo_tags` (`memo_id`,`tag_id`);