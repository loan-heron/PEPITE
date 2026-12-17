-- Supprime TOUS les profils de démonstration (et, en cascade, leurs projets,
-- expériences, compétences liées, favoris et conversations).
-- Les vrais comptes ne sont pas touchés : seuls les comptes marqués "demo" partent.
delete from auth.users where raw_app_meta_data ->> 'demo' = 'true';
