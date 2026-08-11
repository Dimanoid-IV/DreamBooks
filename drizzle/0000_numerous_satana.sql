CREATE TABLE `generation_jobs` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`stage` text DEFAULT 'waiting_for_payment' NOT NULL,
	`completed_pages` integer DEFAULT 2 NOT NULL,
	`total_pages` integer DEFAULT 24 NOT NULL,
	`cover_key` text,
	`sample_page_key` text,
	`pdf_key` text,
	`last_error` text,
	`attempts` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_generation_jobs_order` ON `generation_jobs` (`order_id`);--> statement-breakpoint
CREATE INDEX `idx_generation_jobs_stage` ON `generation_jobs` (`stage`);--> statement-breakpoint
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`customer_name` text NOT NULL,
	`phone` text,
	`language` text NOT NULL,
	`theme` text NOT NULL,
	`child_name` text NOT NULL,
	`child_age` integer NOT NULL,
	`interests` text,
	`format` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`shipping_cents` integer DEFAULT 0 NOT NULL,
	`locker_id` text,
	`locker_name` text,
	`locker_address` text,
	`status` text DEFAULT 'payment_pending' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_orders_email` ON `orders` (`email`);--> statement-breakpoint
CREATE INDEX `idx_orders_status_created` ON `orders` (`status`,`created_at`);--> statement-breakpoint
CREATE TABLE `parcel_lockers` (
	`id` text PRIMARY KEY NOT NULL,
	`provider` text DEFAULT 'unisend' NOT NULL,
	`country` text DEFAULT 'EE' NOT NULL,
	`city` text NOT NULL,
	`name` text NOT NULL,
	`address` text NOT NULL,
	`postal_code` text,
	`active` integer DEFAULT true NOT NULL,
	`synced_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_parcel_lockers_city_active` ON `parcel_lockers` (`city`,`active`);