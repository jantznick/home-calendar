.PHONY: dev-db-up dev-db-down dev-db-logs prod-up prod-down prod-logs prod-build

# Development database commands
dev-db-up:
	docker-compose -f docker-compose.dev.yml up -d

dev-db-down:
	docker-compose -f docker-compose.dev.yml down

dev-db-logs:
	docker-compose -f docker-compose.dev.yml logs -f

# Production commands
prod-up:
	docker-compose up -d

prod-down:
	docker-compose down

prod-logs:
	docker-compose logs -f

prod-build:
	docker-compose up -d --build

prod-migrate:
	docker-compose exec backend npx prisma migrate deploy

