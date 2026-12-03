-- P Retail Co. demo catalog expansion.
insert into public.categories(name,slug,description) values
('Beds','beds','Beds and bedroom furniture'),
('Desks','desks','Study desks and office furniture')
on conflict(slug) do nothing;

insert into public.products(category_id,name,slug,description,price,stock_quantity,reorder_level,image_url,is_active)
select c.id,v.name,v.slug,v.description,v.price,v.stock,v.reorder,v.image,true
from (values
 ('Beds','Queen Platform Bed','queen-platform-bed','Modern low-profile queen bed with a warm wood finish.',29500::numeric,6,2,'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85'),
 ('Desks','Minimalist Writing Desk','minimalist-writing-desk','Clean-lined desk for a comfortable home office or study area.',8750::numeric,10,3,'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85'),
 ('Sofas','Two-Seater Loveseat','two-seater-loveseat','Compact upholstered loveseat designed for smaller living spaces.',24900::numeric,4,3,'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85'),
 ('Storage','Modern TV Console','modern-tv-console','Contemporary media console with practical storage compartments.',11500::numeric,7,3,'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=85'),
 ('Tables','Oak Bedside Table','oak-bedside-table','Compact side table with a natural oak-inspired finish.',4200::numeric,14,5,'https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=1200&q=85')
) as v(category,name,slug,description,price,stock,reorder,image)
join public.categories c on c.slug=v.category
on conflict(slug) do update set
 category_id=excluded.category_id,
 description=excluded.description,
 price=excluded.price,
 stock_quantity=excluded.stock_quantity,
 reorder_level=excluded.reorder_level,
 image_url=excluded.image_url,
 is_active=true,
 updated_at=now();