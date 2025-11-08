# Migration pour supporter les packs dans les commandes

## Problème
L'erreur `ERREUR: une valeur NULL viole la contrainte NOT NULL de la colonne « product_id »` se produit parce que la table `order_items` a toujours une contrainte NOT NULL sur `product_id`, alors que nous voulons maintenant permettre soit un `product_id` soit un `pack_id`.

## Solution
Exécutez le script SQL de migration `migration-order-items-packs.sql` pour :
1. Rendre `product_id` nullable
2. Ajouter la colonne `pack_id`
3. Ajouter les contraintes nécessaires

## Instructions

### Option 1 : Via psql (recommandé)
```bash
psql -U postgres -d sitemeuble_db -f site-backend/migration-order-items-packs.sql
```

### Option 2 : Via pgAdmin ou autre outil
1. Ouvrez pgAdmin ou votre outil de gestion PostgreSQL
2. Connectez-vous à la base de données `sitemeuble_db`
3. Ouvrez le fichier `site-backend/migration-order-items-packs.sql`
4. Exécutez le script

### Option 3 : Via la ligne de commande directement
```bash
cd site-backend
psql -U postgres -d sitemeuble_db << EOF
ALTER TABLE order_items ALTER COLUMN product_id DROP NOT NULL;
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS pack_id BIGINT;

DO \$\$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_order_items_pack' 
        AND table_name = 'order_items'
    ) THEN
        ALTER TABLE order_items 
        ADD CONSTRAINT fk_order_items_pack 
        FOREIGN KEY (pack_id) REFERENCES packs(id) ON DELETE CASCADE;
    END IF;
END \$\$;

DO \$\$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'chk_order_item_product_or_pack' 
        AND table_name = 'order_items'
    ) THEN
        ALTER TABLE order_items 
        ADD CONSTRAINT chk_order_item_product_or_pack 
        CHECK (
            (product_id IS NOT NULL AND pack_id IS NULL) OR 
            (product_id IS NULL AND pack_id IS NOT NULL)
        );
    END IF;
END \$\$;

CREATE INDEX IF NOT EXISTS idx_order_items_pack_id ON order_items(pack_id);
EOF
```

## Vérification
Après avoir exécuté la migration, vérifiez que les changements sont appliqués :
```sql
SELECT 
    column_name, 
    data_type, 
    is_nullable 
FROM information_schema.columns 
WHERE table_name = 'order_items' 
AND column_name IN ('product_id', 'pack_id');
```

Vous devriez voir :
- `product_id` avec `is_nullable = YES`
- `pack_id` avec `is_nullable = YES`

## Important
⚠️ **N'oubliez pas d'exécuter cette migration avant de tester la commande de packs !**

Si vous utilisez `ddl-auto: update` dans Hibernate, la colonne `pack_id` pourrait être créée automatiquement, mais la contrainte NOT NULL sur `product_id` ne sera pas supprimée automatiquement. Vous devez donc exécuter cette migration manuellement.

