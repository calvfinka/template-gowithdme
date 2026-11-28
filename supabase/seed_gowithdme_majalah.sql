-- Isi awal. Upload dulu file seed/gowithdme-majalah-v10.2.xml ke bucket "templates"
-- dengan path persis: gowithdme-majalah/v10.2.xml (Dashboard > Storage > templates), lalu jalankan ini.
with t as (
  insert into tpl_templates(slug,name,tagline,description,screenshots,features)
  values('gowithdme-majalah','GoWithDME Majalah','Template Blogger gratis bergaya majalah untuk blog berita dan opini.',
  'Template Blogger bergaya majalah untuk blog berita dan opini. Gratis, unduh XML lalu pasang lewat Tema Blogger.',
  array['assets/tpl-demo-light.webp','assets/tpl-demo-dark.webp'],
  array['Mode gelap','Dua bahasa (Indonesia dan Inggris)','Mode Atur','Bergaya majalah, cocok untuk berita dan opini'])
  on conflict (slug) do nothing returning id)
insert into tpl_versions(template_id,version,released_at,changelog,file_path)
select id,'10.2',current_date,array['Rilis di template.gowithdme.com'],'gowithdme-majalah/v10.2.xml' from t;
