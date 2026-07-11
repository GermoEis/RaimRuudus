# Facebooki integratsioon

## Praegu valmis MVP

Admin saab veebilehe postitusele lisada Facebooki postituse URL-i ja valida, kas veebilehel proovitakse näidata Facebooki embed'i. Avalikus vaates jääb alati alles ka tavaline Facebooki link. Frontend ei sisalda Meta access token'it.

See lahendus ei impordi Facebooki postitusi automaatselt. Embed võib olla kasutaja privaatsus-, küpsise- või brauseriseadete tõttu blokeeritud; tavaline link töötab sellest sõltumatult.

## Täielik Meta Graph API integratsioon

Automaatse impordi jaoks on vaja:

1. Meta Developers keskkonnas loodud rakendust;
2. Räim Ruuduse Facebooki lehe administraatori õigusi;
3. Page access token'it ja vajalikke Meta õigusi;
4. Supabase Edge Function'it, mis suhtleb Meta API-ga serveri poolel;
5. Meta token'it Supabase Edge Function secrets'is, mitte Vite'i keskkonnamuutujas;
6. token'i aegumise ja uuendamise protsessi;
7. adminivaadet, mis küsib Edge Function'ilt viimased Facebooki postitused ning loob valitud kirjest `posts` rea.

Soovituslik voog on: admin avab Facebooki impordi, Edge Function loeb lehe postitused, admin valib kirje, Edge Function tagastab teksti/pildi/URL-i ning frontend loob sellest veebilehe mustandi. Admin vaatab mustandi üle ja avaldab selle käsitsi.

Meta API õigused ja review-nõuded võivad ajas muutuda. Enne täislahendust tuleb kontrollida Meta ametlikku dokumentatsiooni ning rakenduse õiguste hetkeseisu.
