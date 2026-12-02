-- Everyday duas from the Sunnah: waking, sleeping, leaving home, eating, getting dressed, travel, rain and
-- wind, the toilet, sneezing and the end of a gathering. All from Hisn al-Muslim (its item numbers are the ids).
--
-- As in migration 021, each dua's Arabic is taken word for word from the hadith it is cited to (the open
-- hadith-api dataset, sunnah.com's text), checked by script; only commas are added. Where Hisn al-Muslim's
-- wording differs, the hadith's is used: the rain dua (172) is "sayyiban nafi'a" as in al-Bukhari, without
-- the "Allahumma" of other narrations; the wind dua is Hisn 167 (Sahih Muslim), and for travel (207) the
-- three takbirs and the words added on returning are given in the note. For eating (178) the dua is the
-- words for when you forgot Bismillah at the start. Gradings for Abu Dawud are al-Albani's, with
-- Zubair Ali Zai's noted where he graded it weak.
--
-- All rows are 'pending': nothing appears in the app until it is approved on the review screen.
-- Safe to re-run: existing rows are skipped.

INSERT INTO public.sunnah_duas (
  id, situation, sort, feelings, arabic, transliteration, translation, repeat, note, source, source_url, grade, book
)
VALUES
  -- waking · Hisn al-Muslim 1 · Sahih al-Bukhari 6324
  (
    '1',
    'waking',
    0,
    ARRAY[]::text[],
    'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا، وَإِلَيْهِ النُّشُورُ',
    'Alhamdu lillahil-lathee ahyana ba''da ma amatana wa-ilayhin-nushoor.',
    'All praise is for Allah who gave us life after having taken it from us, and to Him is the resurrection.',
    1,
    'What the Prophet ﷺ said when he woke up.',
    'Sahih al-Bukhari 6324',
    'https://sunnah.com/bukhari:6324',
    NULL,
    'Hisn al-Muslim'
  ),
  -- sleeping · Hisn al-Muslim 105 · Sahih al-Bukhari 6324
  (
    '105',
    'sleeping',
    100,
    ARRAY[]::text[],
    'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    'Bismika Allahumma amootu wa-ahya.',
    'In Your name, O Allah, I die and I live.',
    1,
    'What the Prophet ﷺ said when he was about to sleep.',
    'Sahih al-Bukhari 6324',
    'https://sunnah.com/bukhari:6324',
    NULL,
    'Hisn al-Muslim'
  ),
  -- sleeping · Hisn al-Muslim 102 · Sahih al-Bukhari 6320
  (
    '102',
    'sleeping',
    101,
    ARRAY[]::text[],
    'بِاسْمِكَ رَبِّ وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، إِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ',
    'Bismika rabbi wada''tu janbee, wabika arfa''uh, in amsakta nafsee farhamha, wa-in arsaltaha fahfathha bima tahfathu bihi ''ibadakas-saliheen.',
    'In Your name, my Lord, I lie down on my side, and by You I rise. If You keep my soul, have mercy on it, and if You send it back, protect it as You protect Your righteous servants.',
    1,
    'The hadith says to dust off the bed first with the edge of your garment.',
    'Sahih al-Bukhari 6320',
    'https://sunnah.com/bukhari:6320',
    NULL,
    'Hisn al-Muslim'
  ),
  -- sleeping · Hisn al-Muslim 104 · Sunan Abi Dawud 5045
  (
    '104',
    'sleeping',
    102,
    ARRAY[]::text[],
    'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ',
    'Allahumma qinee ''athabaka yawma tab''athu ''ibadak.',
    'O Allah, protect me from Your punishment on the day You resurrect Your servants.',
    3,
    'He ﷺ would put his right hand under his cheek and say it three times.',
    'Sunan Abi Dawud 5045',
    'https://sunnah.com/abudawud:5045',
    'Sahih (al-Albani)',
    'Hisn al-Muslim'
  ),
  -- leaving-home · Hisn al-Muslim 16 · Sunan Abi Dawud 5095
  (
    '16',
    'leaving-home',
    200,
    ARRAY[]::text[],
    'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ',
    'Bismil-lah, tawakkaltu ''alal-lah, la hawla wala quwwata illa billah.',
    'In the name of Allah, I place my trust in Allah, and there is no might nor power except with Allah.',
    1,
    'It is said to the one who says it: you are guided, taken care of and protected.',
    'Sunan Abi Dawud 5095',
    'https://sunnah.com/abudawud:5095',
    'Sahih (al-Albani)',
    'Hisn al-Muslim'
  ),
  -- leaving-home · Hisn al-Muslim 17 · Sunan Abi Dawud 5094
  (
    '17',
    'leaving-home',
    201,
    ARRAY[]::text[],
    'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أَضِلَّ أَوْ أُضَلَّ، أَوْ أَزِلَّ أَوْ أُزَلَّ، أَوْ أَظْلِمَ أَوْ أُظْلَمَ، أَوْ أَجْهَلَ أَوْ يُجْهَلَ عَلَىَّ',
    'Allahumma innee a''oothu bika an adilla aw udall, aw azilla aw uzall, aw athlima aw uthlam, aw ajhala aw yujhala ''alay.',
    'O Allah, I take refuge with You lest I go astray or be led astray, slip or be made to slip, wrong others or be wronged, act foolishly or be treated foolishly.',
    1,
    'Umm Salamah said he ﷺ never left her house without raising his eyes to the sky and saying this.',
    'Sunan Abi Dawud 5094',
    'https://sunnah.com/abudawud:5094',
    'Sahih (al-Albani); weak according to Zubair Ali Zai',
    'Hisn al-Muslim'
  ),
  -- eating · Hisn al-Muslim 178 · Sunan Abi Dawud 3767
  (
    '178',
    'eating',
    300,
    ARRAY[]::text[],
    'بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ',
    'Bismil-lahi awwalahu wa-akhirah.',
    'In the name of Allah, at its beginning and at its end.',
    1,
    'Begin eating with Bismillah. If you forgot at the start, say this when you remember.',
    'Sunan Abi Dawud 3767',
    'https://sunnah.com/abudawud:3767',
    'Sahih (al-Albani)',
    'Hisn al-Muslim'
  ),
  -- eating · Hisn al-Muslim 180 · Sunan Abi Dawud 4023
  (
    '180',
    'eating',
    301,
    ARRAY[]::text[],
    'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا الطَّعَامَ وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلاَ قُوَّةٍ',
    'Alhamdu lillahil-lathee at''amanee hathat-ta''am, warazaqaneehi min ghayri hawlin minnee wala quwwah.',
    'All praise is for Allah who fed me this food and provided it for me, without any might or power on my part.',
    1,
    'Said after eating. The Prophet ﷺ said whoever says it is forgiven his past sins.',
    'Sunan Abi Dawud 4023',
    'https://sunnah.com/abudawud:4023',
    'Hasan (al-Albani)',
    'Hisn al-Muslim'
  ),
  -- dressing · Hisn al-Muslim 5 · Sunan Abi Dawud 4023
  (
    '5',
    'dressing',
    400,
    ARRAY[]::text[],
    'الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَذَا الثَّوْبَ وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلاَ قُوَّةٍ',
    'Alhamdu lillahil-lathee kasanee hathath-thawb, warazaqaneehi min ghayri hawlin minnee wala quwwah.',
    'All praise is for Allah who clothed me with this garment and provided it for me, without any might or power on my part.',
    1,
    'Said when putting on clothes. The same hadith promises forgiveness of past sins.',
    'Sunan Abi Dawud 4023',
    'https://sunnah.com/abudawud:4023',
    'Hasan (al-Albani)',
    'Hisn al-Muslim'
  ),
  -- travel · Hisn al-Muslim 207 · Sahih Muslim 1342
  (
    '207',
    'travel',
    500,
    ARRAY[]::text[],
    'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ، اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ، اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ، وَالْخَلِيفَةُ فِي الأَهْلِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ وَعْثَاءِ السَّفَرِ، وَكَآبَةِ الْمَنْظَرِ، وَسُوءِ الْمُنْقَلَبِ فِي الْمَالِ وَالأَهْلِ',
    'Subhanal-lathee sakhkhara lana hatha wama kunna lahu muqrineen, wa-inna ila rabbina lamunqaliboon. Allahumma inna nas''aluka fee safarina hathal-birra wattaqwa, waminal-''amali ma tarda. Allahumma hawwin ''alayna safarana hatha watwi ''anna bu''dah. Allahumma antas-sahibu fis-safar, walkhaleefatu fil-ahl. Allahumma innee a''oothu bika min wa''tha''is-safar, waka''abatil-manthar, wasoo''il-munqalabi fil-mali wal-ahl.',
    'How perfect is the One who has placed this at our service, when we could never have managed it ourselves, and to our Lord we will surely return. O Allah, on this journey we ask You for righteousness and piety, and for deeds that please You. O Allah, make this journey easy for us and fold up its distance. O Allah, You are the Companion on the journey and the One who looks after the family. O Allah, I take refuge with You from the hardship of travel, from distressing sights, and from returning to find harm in my wealth or family.',
    1,
    'Said after Allahu akbar three times, once mounted for a journey. On returning he ﷺ said it again and added: Ayiboon, ta''iboon, ''abidoon, lirabbina hamidoon (We return, repenting, worshipping and praising our Lord).',
    'Sahih Muslim 1342',
    'https://sunnah.com/muslim:1342',
    NULL,
    'Hisn al-Muslim'
  ),
  -- weather · Hisn al-Muslim 172 · Sahih al-Bukhari 1032
  (
    '172',
    'weather',
    600,
    ARRAY[]::text[],
    'صَيِّبًا نَافِعًا',
    'Sayyiban nafi''a.',
    'May it be a beneficial rain.',
    1,
    'What the Prophet ﷺ said when he saw rain.',
    'Sahih al-Bukhari 1032',
    'https://sunnah.com/bukhari:1032',
    NULL,
    'Hisn al-Muslim'
  ),
  -- weather · Hisn al-Muslim 167 · Sahih Muslim 899b
  (
    '167',
    'weather',
    601,
    ARRAY[]::text[],
    'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا، وَخَيْرَ مَا فِيهَا، وَخَيْرَ مَا أُرْسِلَتْ بِهِ، وَأَعُوذُ بِكَ مِنْ شَرِّهَا، وَشَرِّ مَا فِيهَا، وَشَرِّ مَا أُرْسِلَتْ بِهِ',
    'Allahumma innee as''aluka khayraha, wakhayra ma feeha, wakhayra ma ursilat bih, wa-a''oothu bika min sharriha, washarri ma feeha, washarri ma ursilat bih.',
    'O Allah, I ask You for its good, the good within it and the good it was sent with, and I take refuge with You from its evil, the evil within it and the evil it was sent with.',
    1,
    'What the Prophet ﷺ said when a strong wind blew.',
    'Sahih Muslim 899b',
    'https://sunnah.com/muslim:899b',
    NULL,
    'Hisn al-Muslim'
  ),
  -- restroom · Hisn al-Muslim 10 · Sahih al-Bukhari 142
  (
    '10',
    'restroom',
    700,
    ARRAY[]::text[],
    'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
    'Allahumma innee a''oothu bika minal-khubuthi walkhaba''ith.',
    'O Allah, I take refuge with You from evil and from evil beings.',
    1,
    'Said before entering the toilet.',
    'Sahih al-Bukhari 142',
    'https://sunnah.com/bukhari:142',
    NULL,
    'Hisn al-Muslim'
  ),
  -- restroom · Hisn al-Muslim 11 · Sunan Abi Dawud 30
  (
    '11',
    'restroom',
    701,
    ARRAY[]::text[],
    'غُفْرَانَكَ',
    'Ghufranak.',
    'I ask You for forgiveness.',
    1,
    'Said on leaving the toilet.',
    'Sunan Abi Dawud 30',
    'https://sunnah.com/abudawud:30',
    'Sahih (al-Albani)',
    'Hisn al-Muslim'
  ),
  -- sneezing · Hisn al-Muslim 188 · Sahih al-Bukhari 6224
  (
    '188',
    'sneezing',
    800,
    ARRAY[]::text[],
    'الْحَمْدُ لِلَّهِ · يَرْحَمُكَ اللَّهُ · يَهْدِيكُمُ اللَّهُ وَيُصْلِحُ بَالَكُمْ',
    'Alhamdu lillah · Yarhamukal-lah · Yahdeekumul-lahu wayuslihu balakum.',
    'The one who sneezes says: All praise is for Allah. The one who hears says: May Allah have mercy on you. The first replies: May Allah guide you and set your affairs right.',
    1,
    'A short exchange between the one who sneezes and whoever hears him.',
    'Sahih al-Bukhari 6224',
    'https://sunnah.com/bukhari:6224',
    NULL,
    'Hisn al-Muslim'
  ),
  -- gathering · Hisn al-Muslim 196 · Sunan Abi Dawud 4859
  (
    '196',
    'gathering',
    900,
    ARRAY[]::text[],
    'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ',
    'Subhanakal-lahumma wabihamdik, ash-hadu an la ilaha illa ant, astaghfiruka wa-atoobu ilayk.',
    'How perfect You are, O Allah, and all praise is Yours. I bear witness that none has the right to be worshipped except You. I seek Your forgiveness and turn to You in repentance.',
    1,
    'Said before getting up from a gathering. The Prophet ﷺ called it an expiation for whatever happened in it.',
    'Sunan Abi Dawud 4859',
    'https://sunnah.com/abudawud:4859',
    'Hasan Sahih (al-Albani)',
    'Hisn al-Muslim'
  )
ON CONFLICT (id) DO NOTHING;
