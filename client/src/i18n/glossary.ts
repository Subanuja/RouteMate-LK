import type { LanguageCode } from '../types'

type Translation = { si: string; ta: string }

/**
 * Display names and fixed English phrases.
 * The journey engine still uses the English names.
 */
export const phrases: Record<string, Translation> = {
  Bus: { si: 'බස්', ta: 'பேருந்து' },
  Train: { si: 'දුම්රිය', ta: 'ரயில்' },
  'Bus and train': { si: 'බස් සහ දුම්රිය', ta: 'பேருந்து மற்றும் ரயில்' },
  'Railway station': { si: 'දුම්රිය ස්ථානය', ta: 'தொடருந்து நிலையம்' },
  'End of service': { si: 'සේවය අවසන්', ta: 'சேவை முடிவு' },
  'Demonstration Data – Not Live': {
    si: 'ආදර්ශන දත්ත – සජීවී නොවේ',
    ta: 'செயல்விளக்கத் தரவு – நேரலை அல்ல',
  },
  DEMO: { si: 'ආදර්ශනය', ta: 'செயல்விளக்கம்' },
  'Demonstration data – not live or officially verified': {
    si: 'ආදර්ශන දත්තයි. සජීවී හෝ නිල වශයෙන් තහවුරු කළ දෙයක් නොවේ.',
    ta: 'இது செயல்விளக்கத் தரவு. நேரலை அல்லது அதிகாரப்பூர்வமாக உறுதிசெய்யப்பட்டது அல்ல.',
  },
  'Demonstration schedules only. Not live or officially verified.': {
    si: 'ආදර්ශන කාලසටහන් පමණි. සජීවී හෝ නිල වශයෙන් තහවුරු කළ ඒවා නොවේ.',
    ta: 'செயல்விளக்க அட்டவணைகள் மட்டும். நேரலை அல்லது அதிகாரப்பூர்வமாக உறுதிசெய்யப்பட்டவை அல்ல.',
  },
  'Main campus': { si: 'ප්‍රධාන මණ්ඩපය', ta: 'பிரதான வளாகம்' },
  Gangodawila: { si: 'ගංගොඩවිල', ta: 'கங்கொடவில' },
  Dalugama: { si: 'දළුගම', ta: 'தளுகம' },
  Vantharumoolai: { si: 'වන්තාරුමූලය', ta: 'வந்தாறுமூலை' },
  'Main Line': { si: 'ප්‍රධාන මාර්ගය', ta: 'பிரதான பாதை' },
  'Coast Line': { si: 'වෙරළ මාර්ගය', ta: 'கரையோரப் பாதை' },
  'Northern Line': { si: 'උතුරු මාර්ගය', ta: 'வடக்குப் பாதை' },
  'Route 1': { si: 'මාර්ගය 1', ta: 'வழி 1' },
  'Route 2': { si: 'මාර්ගය 2', ta: 'வழி 2' },
  'Route 15': { si: 'මාර්ගය 15', ta: 'வழி 15' },
  'Route 31': { si: 'මාර්ගය 31', ta: 'வழி 31' },
  'Route 49': { si: 'මාර්ගය 49', ta: 'வழி 49' },
  Western: { si: 'බස්නාහිර', ta: 'மேல்' },
  Central: { si: 'මධ්‍යම', ta: 'மத்திய' },
  Southern: { si: 'දකුණු', ta: 'தென்' },
  Northern: { si: 'උතුරු', ta: 'வட' },
  Eastern: { si: 'නැගෙනහිර', ta: 'கிழக்கு' },
  'North Western': { si: 'වයඹ', ta: 'வடமேல்' },
  'North Central': { si: 'උතුරු මැද', ta: 'வடமத்திய' },
  Uva: { si: 'ඌව', ta: 'ஊவா' },
  Sabaragamuwa: { si: 'සබරගමුව', ta: 'சப்ரகமுவ' },
  'Colombo Fort': { si: 'කොළඹ කොටුව', ta: 'கொழும்பு கோட்டை' },
  Colombo: { si: 'කොළඹ', ta: 'கொழும்பு' },
  Dehiwala: { si: 'දෙහිවල', ta: 'தெஹிவளை' },
  'Mount Lavinia': { si: 'ගල්කිස්ස', ta: 'கல்கிசை' },
  Moratuwa: { si: 'මොරටුව', ta: 'மொறட்டுவை' },
  Panadura: { si: 'පානදුර', ta: 'பாணந்துறை' },
  Kalutara: { si: 'කළුතර', ta: 'களுத்துறை' },
  Gampaha: { si: 'ගම්පහ', ta: 'கம்பஹா' },
  Negombo: { si: 'මීගමුව', ta: 'நீர்கொழும்பு' },
  Wattala: { si: 'වත්තල', ta: 'வத்தளை' },
  Kadawatha: { si: 'කඩවත', ta: 'கடவதை' },
  Kaduwela: { si: 'කඩුවෙල', ta: 'கடுவெல' },
  Homagama: { si: 'හෝමාගම', ta: 'ஹோமாகம' },
  Maharagama: { si: 'මහරගම', ta: 'மகரகம' },
  Kandy: { si: 'මහනුවර', ta: 'கண்டி' },
  Peradeniya: { si: 'පේරාදෙණිය', ta: 'பேராதனை' },
  Matale: { si: 'මාතලේ', ta: 'மாத்தளை' },
  Nawalapitiya: { si: 'නාවලපිටිය', ta: 'நாவலப்பிட்டி' },
  Gampola: { si: 'ගම්පොල', ta: 'கம்பளை' },
  'Nuwara Eliya': { si: 'නුවරඑළිය', ta: 'நுவரெலியா' },
  Hatton: { si: 'හැටන්', ta: 'ஹட்டன்' },
  Galle: { si: 'ගාල්ල', ta: 'காலி' },
  Hikkaduwa: { si: 'හික්කඩුව', ta: 'ஹிக்கடுவை' },
  Ambalangoda: { si: 'අම්බලන්ගොඩ', ta: 'அம்பலாங்கொடை' },
  Matara: { si: 'මාතර', ta: 'மாத்தறை' },
  Weligama: { si: 'වැලිගම', ta: 'வெலிகம' },
  Tangalle: { si: 'තංගල්ල', ta: 'தங்காலை' },
  Hambantota: { si: 'හම්බන්තොට', ta: 'அம்பாந்தோட்டை' },
  Batticaloa: { si: 'මඩකලපුව', ta: 'மட்டக்களப்பு' },
  Ampara: { si: 'අම්පාර', ta: 'அம்பாறை' },
  Kalmunai: { si: 'කල්මුණේ', ta: 'கல்முனை' },
  Akkaraipattu: { si: 'අක්කරපත්තුව', ta: 'அக்கரைப்பற்று' },
  Trincomalee: { si: 'ත්‍රිකුණාමලය', ta: 'திருகோணமலை' },
  Kattankudy: { si: 'කාත්තන්කුඩි', ta: 'காத்தான்குடி' },
  Jaffna: { si: 'යාපනය', ta: 'யாழ்ப்பாணம்' },
  Kilinochchi: { si: 'කිලිනොච්චිය', ta: 'கிளிநொச்சி' },
  Vavuniya: { si: 'වවුනියාව', ta: 'வவுனியா' },
  Mannar: { si: 'මන්නාරම', ta: 'மன்னார்' },
  Mullaitivu: { si: 'මුලතිව්', ta: 'முல்லைத்தீவு' },
  'Point Pedro': { si: 'පේදුරු තුඩුව', ta: 'பருத்தித்துறை' },
  Anuradhapura: { si: 'අනුරාධපුරය', ta: 'அனுராதபுரம்' },
  Polonnaruwa: { si: 'පොළොන්නරුව', ta: 'பொலன்னறுவை' },
  Medawachchiya: { si: 'මැදවච්චිය', ta: 'மெதவாச்சி' },
  Dambulla: { si: 'දඹුල්ල', ta: 'தம்புள்ளை' },
  Badulla: { si: 'බදුල්ල', ta: 'பதுளை' },
  Bandarawela: { si: 'බණ්ඩාරවෙල', ta: 'பண்டாரவளை' },
  Ella: { si: 'ඇල්ල', ta: 'எல்ல' },
  Monaragala: { si: 'මොණරාගල', ta: 'மொணராகலை' },
  Haputale: { si: 'හපුතලේ', ta: 'அப்புத்தளை' },
  Ratnapura: { si: 'රත්නපුර', ta: 'இரத்தினபுரி' },
  Kegalle: { si: 'කෑගල්ල', ta: 'கேகாலை' },
  Balangoda: { si: 'බලන්ගොඩ', ta: 'பலாங்கொடை' },
  Embilipitiya: { si: 'ඇඹිලිපිටිය', ta: 'எம்பிலிபிட்டி' },
  Kurunegala: { si: 'කුරුණෑගල', ta: 'குருநாகல்' },
  Puttalam: { si: 'පුත්තලම', ta: 'புத்தளம்' },
  Chilaw: { si: 'හලාවත', ta: 'சிலாபம்' },
  Kuliyapitiya: { si: 'කුලියාපිටිය', ta: 'குளியாப்பிட்டி' },
  'Nanu Oya': { si: 'නානුඔය', ta: 'நானுஓயா' },
  Sigiriya: { si: 'සීගිරිය', ta: 'சீகிரியா' },
  Nugegoda: { si: 'නුගේගොඩ', ta: 'நுகேகொடை' },
  Kelaniya: { si: 'කැලණිය', ta: 'களனி' },
  Oluvil: { si: 'ඔලුවිල්', ta: 'ஒலுவில்' },
  Mihintale: { si: 'මිහින්තලේ', ta: 'மிஹிந்தலை' },
  Belihuloya: { si: 'බෙලිහුල්ඔය', ta: 'பெலிஹுலோயா' },
  Nawala: { si: 'නාවල', ta: 'நாவல' },
  'University of Colombo': { si: 'කොළඹ විශ්වවිද්‍යාලය', ta: 'கொழும்பு பல்கலைக்கழகம்' },
  'University of Moratuwa': { si: 'මොරටුව විශ්වවිද්‍යාලය', ta: 'மொறட்டுவை பல்கலைக்கழகம்' },
  'University of Sri Jayewardenepura': {
    si: 'ශ්‍රී ජයවර්ධනපුර විශ්වවිද්‍යාලය',
    ta: 'இலங்கை ஜயவர்தனபுர பல்கலைக்கழகம்',
  },
  'University of Kelaniya': { si: 'කැලණිය විශ්වවිද්‍යාලය', ta: 'களனி பல்கலைக்கழகம்' },
  'University of Peradeniya': { si: 'පේරාදෙණිය විශ්වවිද්‍යාලය', ta: 'பேராதனை பல்கலைக்கழகம்' },
  'University of Jaffna': { si: 'යාපනය විශ්වවිද්‍යාලය', ta: 'யாழ்ப்பாணப் பல்கலைக்கழகம்' },
  'South Eastern University of Sri Lanka': {
    si: 'ශ්‍රී ලංකා අග්නිදිග විශ්වවිද්‍යාලය',
    ta: 'இலங்கை தென்கிழக்குப் பல்கலைக்கழகம்',
  },
  'Eastern University, Sri Lanka': {
    si: 'ශ්‍රී ලංකා නැගෙනහිර විශ්වවිද්‍යාලය',
    ta: 'கிழக்குப் பல்கலைக்கழகம், இலங்கை',
  },
  'Rajarata University of Sri Lanka': { si: 'රජරට විශ්වවිද්‍යාලය', ta: 'ராஜரட்ட பல்கலைக்கழகம்' },
  'Sabaragamuwa University of Sri Lanka': {
    si: 'සබරගමුව විශ්වවිද්‍යාලය',
    ta: 'சப்ரகமுவ பல்கலைக்கழகம்',
  },
  'Wayamba University of Sri Lanka': { si: 'වයඹ විශ්වවිද්‍යාලය', ta: 'வயம்ப பல்கலைக்கழகம்' },
  'Uva Wellassa University': { si: 'ඌව වෙල්ලස්ස විශ්වවිද්‍යාලය', ta: 'ஊவா வெல்லஸ்ஸ பல்கலைக்கழகம்' },
  'University of Vavuniya': { si: 'වවුනියා විශ්වවිද්‍යාලය', ta: 'வவுனியா பல்கலைக்கழகம்' },
  'The Open University of Sri Lanka': {
    si: 'ශ්‍රී ලංකා විවෘත විශ්වවිද්‍යාලය',
    ta: 'இலங்கை திறந்த பல்கலைக்கழகம்',
  },
  'Buddhist and Pali University of Sri Lanka': {
    si: 'බෞද්ධ හා පාලි විශ්වවිද්‍යාලය',
    ta: 'பௌத்த மற்றும் பாளி பல்கலைக்கழகம்',
  },
  'Main Line demonstration train (early)': {
    si: 'ප්‍රධාන මාර්ගයේ ආදර්ශන දුම්රිය (ඉක්මනින්)',
    ta: 'பிரதான பாதை செயல்விளக்க ரயில் (அதிகாலை)',
  },
  'Main Line demonstration train (morning)': {
    si: 'ප්‍රධාන මාර්ගයේ ආදර්ශන දුම්රිය (උදෑසන)',
    ta: 'பிரதான பாதை செயல்விளக்க ரயில் (காலை)',
  },
  'Main Line demonstration train (later morning)': {
    si: 'ප්‍රධාන මාර්ගයේ ආදර්ශන දුම්රිය (පසු උදෑසන)',
    ta: 'பிரதான பாதை செயல்விளக்க ரயில் (காலை தாமதம்)',
  },
  'Main Line demonstration train (tight Kandy connection)': {
    si: 'ප්‍රධාන මාර්ගයේ ආදර්ශන දුම්රිය (මහනුවර කෙටි සම්බන්ධය)',
    ta: 'பிரதான பாதை செயல்விளக்க ரயில் (கண்டி குறுகிய இணைப்பு)',
  },
  'Main Line demonstration train (Kandy – Ella morning)': {
    si: 'ප්‍රධාන මාර්ගයේ ආදර්ශන දුම්රිය (මහනුවර – ඇල්ල උදෑසන)',
    ta: 'பிரதான பாதை செயல்விளக்க ரயில் (கண்டி – எல்ல காலை)',
  },
  'Main Line demonstration train (Kandy – Ella later)': {
    si: 'ප්‍රධාන මාර්ගයේ ආදර්ශන දුම්රිය (මහනුවර – ඇල්ල පසුව)',
    ta: 'பிரதான பாதை செயல்விளக்க ரயில் (கண்டி – எல்ல பின்னர்)',
  },
  'Main Line demonstration train (slow Colombo Fort – Ella)': {
    si: 'ප්‍රධාන මාර්ගයේ ආදර්ශන දුම්රිය (කොළඹ කොටුව – ඇල්ල මන්දගාමී)',
    ta: 'பிரதான பாதை செயல்விளக்க ரயில் (கொழும்பு கோட்டை – எல்ல மெதுவானது)',
  },
  'Coast Line demonstration train (morning)': {
    si: 'වෙරළ මාර්ගයේ ආදර්ශන දුම්රිය (උදෑසන)',
    ta: 'கரையோரப் பாதை செயல்விளக்க ரயில் (காலை)',
  },
  'Coast Line demonstration train (later morning)': {
    si: 'වෙරළ මාර්ගයේ ආදර්ශන දුම්රිය (පසු උදෑසන)',
    ta: 'கரையோரப் பாதை செயல்விளக்க ரயில் (காலை தாமதம்)',
  },
  'Coast Line demonstration train (Galle – Matara morning)': {
    si: 'වෙරළ මාර්ගයේ ආදර්ශන දුම්රිය (ගාල්ල – මාතර උදෑසන)',
    ta: 'கரையோரப் பாதை செயல்விளக்க ரயில் (காலி – மாத்தறை காலை)',
  },
  'Coast Line demonstration train (Galle – Matara later)': {
    si: 'වෙරළ මාර්ගයේ ආදර්ශන දුම්රිය (ගාල්ල – මාතර පසුව)',
    ta: 'கரையோரப் பாதை செயல்விளக்க ரயில் (காலி – மாத்தறை பின்னர்)',
  },
  'Northern Line demonstration train': {
    si: 'උතුරු මාර්ගයේ ආදර්ශන දුම්රිය',
    ta: 'வடக்குப் பாதை செயல்விளக்க ரயில்',
  },
  'Route 1 demonstration bus (morning)': {
    si: 'මාර්ගය 1 ආදර්ශන බසය (උදෑසන)',
    ta: 'வழி 1 செயல்விளக்கப் பேருந்து (காலை)',
  },
  'Route 1 demonstration bus (later morning)': {
    si: 'මාර්ගය 1 ආදර්ශන බසය (පසු උදෑසන)',
    ta: 'வழி 1 செயல்விளக்கப் பேருந்து (காலை தாமதம்)',
  },
  'Hill-country demonstration bus (Kandy – Ella)': {
    si: 'කඳුකර ආදර්ශන බසය (මහනුවර – ඇල්ල)',
    ta: 'மலைநாட்டு செயல்விளக்கப் பேருந்து (கண்டி – எல்ல)',
  },
  'Route 15 demonstration bus (Kurunegala – Dambulla)': {
    si: 'මාර්ගය 15 ආදර්ශන බසය (කුරුණෑගල – දඹුල්ල)',
    ta: 'வழி 15 செயல்விளக்கப் பேருந்து (குருநாகல் – தம்புள்ளை)',
  },
  'Route 15 demonstration bus (tight Dambulla connection)': {
    si: 'මාර්ගය 15 ආදර්ශන බසය (දඹුල්ල කෙටි සම්බන්ධය)',
    ta: 'வழி 15 செயல்விளக்கப் பேருந்து (தம்புள்ளை குறுகிய இணைப்பு)',
  },
  'Route 15 demonstration bus (Dambulla – Polonnaruwa)': {
    si: 'මාර්ගය 15 ආදර්ශන බසය (දඹුල්ල – පොළොන්නරුව)',
    ta: 'வழி 15 செயல்விளக்கப் பேருந்து (தம்புள்ளை – பொலன்னறுவை)',
  },
  'Route 15 demonstration bus (Colombo Fort – Polonnaruwa)': {
    si: 'මාර්ගය 15 ආදර්ශන බසය (කොළඹ කොටුව – පොළොන්නරුව)',
    ta: 'வழி 15 செயல்விளக்கப் பேருந்து (கொழும்பு கோட்டை – பொலன்னறுவை)',
  },
  'Route 2 demonstration bus (Colombo Fort – Galle)': {
    si: 'මාර්ගය 2 ආදර්ශන බසය (කොළඹ කොටුව – ගාල්ල)',
    ta: 'வழி 2 செயல்விளக்கப் பேருந்து (கொழும்பு கோட்டை – காலி)',
  },
  'Route 2 demonstration bus (Galle – Matara)': {
    si: 'මාර්ගය 2 ආදර්ශන බසය (ගාල්ල – මාතර)',
    ta: 'வழி 2 செயல்விளக்கப் பேருந்து (காலி – மாத்தறை)',
  },
  'Route 4 demonstration bus (Colombo Fort – Anuradhapura)': {
    si: 'මාර්ගය 4 ආදර්ශන බසය (කොළඹ කොටුව – අනුරාධපුරය)',
    ta: 'வழி 4 செயல்விளக்கப் பேருந்து (கொழும்பு கோட்டை – அனுராதபுரம்)',
  },
  'Route 4 demonstration bus (Anuradhapura – Jaffna)': {
    si: 'මාර්ගය 4 ආදර්ශන බසය (අනුරාධපුරය – යාපනය)',
    ta: 'வழி 4 செயல்விளக்கப் பேருந்து (அனுராதபுரம் – யாழ்ப்பாணம்)',
  },
  'Route 49 demonstration bus (Colombo Fort – Trincomalee)': {
    si: 'මාර්ගය 49 ආදර්ශන බසය (කොළඹ කොටුව – ත්‍රිකුණාමලය)',
    ta: 'வழி 49 செயல்விளக்கப் பேருந்து (கொழும்பு கோட்டை – திருகோணமலை)',
  },
  'Route 49 demonstration bus (Polonnaruwa – Batticaloa)': {
    si: 'මාර්ගය 49 ආදර්ශන බසය (පොළොන්නරුව – මඩකලපුව)',
    ta: 'வழி 49 செயல்விளக்கப் பேருந்து (பொலன்னறுவை – மட்டக்களப்பு)',
  },
  'Route 49 demonstration bus (Batticaloa – Polonnaruwa)': {
    si: 'මාර්ගය 49 ආදර්ශන බසය (මඩකලපුව – පොළොන්නරුව)',
    ta: 'வழி 49 செயல்விளக்கப் பேருந்து (மட்டக்களப்பு – பொலன்னறுவை)',
  },
  'Main Line demonstration train (Ella – Badulla)': {
    si: 'ප්‍රධාන මාර්ගයේ ආදර්ශන දුම්රිය (ඇල්ල – බදුල්ල)',
    ta: 'பிரதான பாதை செயல்விளக்க ரயில் (எல்ல – பதுளை)',
  },
  'Nuwara Eliya is not a listed stop. This opens the Kandy to Nanu Oya demonstration train.': {
    si: 'නුවරඑළිය ලැයිස්තුගත නැවතුමක් නොවේ. මෙය මහනුවර සිට නානුඔය දක්වා ආදර්ශන දුම්රිය විවෘත කරයි.',
    ta: 'நுவரெலியா பட்டியலிடப்பட்ட நிறுத்தம் அல்ல. இது கண்டியிலிருந்து நானுஓயா செயல்விளக்க ரயிலைத் திறக்கும்.',
  },
  'Ampara is not a listed stop. This opens the Batticaloa to Polonnaruwa demonstration bus.': {
    si: 'අම්පාර ලැයිස්තුගත නැවතුමක් නොවේ. මෙය මඩකලපුව සිට පොළොන්නරුව දක්වා ආදර්ශන බසය විවෘත කරයි.',
    ta: 'அம்பாறை பட்டியலிடப்பட்ட நிறுத்தம் அல்ல. இது மட்டக்களப்பிலிருந்து பொலன்னறுவை செயல்விளக்கப் பேருந்தைத் திறக்கும்.',
  },
  'Akkaraipattu is not a listed stop. This opens the Colombo Fort to Batticaloa demonstration journey.': {
    si: 'අක්කරපත්තුව ලැයිස්තුගත නැවතුමක් නොවේ. මෙය කොළඹ කොටුව සිට මඩකලපුව දක්වා ආදර්ශන ගමන විවෘත කරයි.',
    ta: 'அக்கரைப்பற்று பட்டியலிடப்பட்ட நிறுத்தம் அல்ல. இது கொழும்பு கோட்டையிலிருந்து மட்டக்களப்பு செயல்விளக்கப் பயணத்தைத் திறக்கும்.',
  },
  'Main Line · Colombo Fort – Kandy': {
    si: 'ප්‍රධාන මාර්ගය · කොළඹ කොටුව – මහනුවර',
    ta: 'பிரதான பாதை · கொழும்பு கோட்டை – கண்டி',
  },
  'Main Line · Kandy – Ella': {
    si: 'ප්‍රධාන මාර්ගය · මහනුවර – ඇල්ල',
    ta: 'பிரதான பாதை · கண்டி – எல்ல',
  },
  'Main Line · Colombo Fort – Ella': {
    si: 'ප්‍රධාන මාර්ගය · කොළඹ කොටුව – ඇල්ල',
    ta: 'பிரதான பாதை · கொழும்பு கோட்டை – எல்ல',
  },
  'Route 1 · Colombo Fort – Kandy': {
    si: 'මාර්ගය 1 · කොළඹ කොටුව – මහනුවර',
    ta: 'வழி 1 · கொழும்பு கோட்டை – கண்டி',
  },
  'Route 31 · Kandy – Ella': {
    si: 'මාර්ගය 31 · මහනුවර – ඇල්ල',
    ta: 'வழி 31 · கண்டி – எல்ல',
  },
  'Route 15 · Kurunegala – Dambulla': {
    si: 'මාර්ගය 15 · කුරුණෑගල – දඹුල්ල',
    ta: 'வழி 15 · குருநாகல் – தம்புள்ளை',
  },
  'Route 15 · Dambulla – Polonnaruwa': {
    si: 'මාර්ගය 15 · දඹුල්ල – පොළොන්නරුව',
    ta: 'வழி 15 · தம்புள்ளை – பொலன்னறுவை',
  },
  'Coast Line · Colombo Fort – Galle': {
    si: 'වෙරළ මාර්ගය · කොළඹ කොටුව – ගාල්ල',
    ta: 'கரையோரப் பாதை · கொழும்பு கோட்டை – காலி',
  },
  'Coast Line · Galle – Matara': {
    si: 'වෙරළ මාර්ගය · ගාල්ල – මාතර',
    ta: 'கரையோரப் பாதை · காலி – மாத்தறை',
  },
  'Coast Line · Colombo Fort – Matara': {
    si: 'වෙරළ මාර්ගය · කොළඹ කොටුව – මාතර',
    ta: 'கரையோரப் பாதை · கொழும்பு கோட்டை – மாத்தறை',
  },
  'Northern Line · Anuradhapura – Jaffna': {
    si: 'උතුරු මාර්ගය · අනුරාධපුරය – යාපනය',
    ta: 'வடக்குப் பாதை · அனுராதபுரம் – யாழ்ப்பாணம்',
  },
  'Route 2 · Galle – Colombo Fort': {
    si: 'මාර්ගය 2 · ගාල්ල – කොළඹ කොටුව',
    ta: 'வழி 2 · காலி – கொழும்பு கோட்டை',
  },
  'Route 49 · Colombo Fort – Trincomalee': {
    si: 'මාර්ගය 49 · කොළඹ කොටුව – ත්‍රිකුණාමලය',
    ta: 'வழி 49 · கொழும்பு கோட்டை – திருகோணமலை',
  },
  'Moratuwa is not in the demonstration timetable.': {
    si: 'මොරටුව ආදර්ශන කාලසටහනේ නැත.',
    ta: 'மொறட்டுவை செயல்விளக்க அட்டவணையில் இல்லை.',
  },
  'Nugegoda is not in the demonstration timetable.': {
    si: 'නුගේගොඩ ආදර්ශන කාලසටහනේ නැත.',
    ta: 'நுகேகொடை செயல்விளக்க அட்டவணையில் இல்லை.',
  },
  'Kelaniya is not in the demonstration timetable.': {
    si: 'කැලණිය ආදර්ශන කාලසටහනේ නැත.',
    ta: 'களனி செயல்விளக்க அட்டவணையில் இல்லை.',
  },
  'Peradeniya is not a timetable stop. Kandy is a separate listed stop and is not shown as the campus.':
    {
      si: 'පේරාදෙණිය කාලසටහන් නැවතුමක් නොවේ. මහනුවර වෙනම ලැයිස්තුගත නැවතුමකි. එය මණ්ඩපය ලෙස නොපෙන්වයි.',
      ta: 'பேராதனை அட்டவணை நிறுத்தம் அல்ல. கண்டி தனி பட்டியல் நிறுத்தம். அது வளாகமாகக் காட்டப்படவில்லை.',
    },
  'Oluvil is not in the demonstration timetable.': {
    si: 'ඔලුවිල් ආදර්ශන කාලසටහනේ නැත.',
    ta: 'ஒலுவில் செயல்விளக்க அட்டவணையில் இல்லை.',
  },
  'Mihintale is not in the demonstration timetable.': {
    si: 'මිහින්තලේ ආදර්ශන කාලසටහනේ නැත.',
    ta: 'மிஹிந்தலை செயல்விளக்க அட்டவணையில் இல்லை.',
  },
  'Belihuloya is not in the demonstration timetable.': {
    si: 'බෙලිහුල්ඔය ආදර්ශන කාලසටහනේ නැත.',
    ta: 'பெலிஹுலோயா செயல்விளக்க அட்டவணையில் இல்லை.',
  },
  'Kuliyapitiya is not in the demonstration timetable.': {
    si: 'කුලියාපිටිය ආදර්ශන කාලසටහනේ නැත.',
    ta: 'குளியாப்பிட்டி செயல்விளக்க அட்டவணையில் இல்லை.',
  },
  'Vavuniya is not in the demonstration timetable.': {
    si: 'වවුනියාව ආදර්ශන කාලසටහනේ නැත.',
    ta: 'வவுனியா செயல்விளக்க அட்டவணையில் இல்லை.',
  },
  'Nawala is not in the demonstration timetable.': {
    si: 'නාවල ආදර්ශන කාලසටහනේ නැත.',
    ta: 'நாவல செயல்விளக்க அட்டவணையில் இல்லை.',
  },
  'Homagama is not in the demonstration timetable.': {
    si: 'හෝමාගම ආදර්ශන කාලසටහනේ නැත.',
    ta: 'ஹோமாகம செயல்விளக்க அட்டவணையில் இல்லை.',
  },
  'Demonstration of a late-departure card': {
    si: 'ප්‍රමාද පිටත්වීමේ කාඩ්පතක ආදර්ශනය',
    ta: 'தாமதமான புறப்பாட்டு அட்டையின் செயல்விளக்கம்',
  },
  'This card shows how a bus alert will look. It does not describe a real delay.': {
    si: 'බස් දැනුම්දීමක් පෙනෙන ආකාරය මෙම කාඩ්පත පෙන්වයි. එය සැබෑ ප්‍රමාදයක් ගැන නොකියයි.',
    ta: 'பேருந்து எச்சரிக்கை எப்படித் தோன்றும் என்பதை இந்த அட்டை காட்டுகிறது. இது உண்மையான தாமதம் அல்ல.',
  },
  'Demonstration of a pending check': {
    si: 'පරීක්ෂණයක් බලා සිටින ආදර්ශනය',
    ta: 'சரிபார்ப்பு நிலுவையில் உள்ள செயல்விளக்கம்',
  },
  'This card shows the pending verification label. It is not a real disruption.': {
    si: 'තහවුරු කිරීම බලා සිටින ලේබලය මෙම කාඩ්පත පෙන්වයි. එය සැබෑ බාධාවක් නොවේ.',
    ta: 'சரிபார்ப்பு நிலுவைச் சிட்டையை இந்த அட்டை காட்டுகிறது. இது உண்மையான இடையூறு அல்ல.',
  },
  'Demonstration of a verified label': {
    si: 'තහවුරු කළ ලේබලයක ආදර්ශනය',
    ta: 'உறுதிசெய்யப்பட்ட சிட்டையின் செயல்விளக்கம்',
  },
  'The verified badge here is only a design example. Nothing on this page has been checked against a real event.':
    {
      si: 'මෙහි තහවුරු ලාංඡනය නිර්මාණ උදාහරණයක් පමණි. මෙම පිටුවේ කිසිවක් සැබෑ සිදුවීමක් සමඟ ගලපා නැත.',
      ta: 'இங்கே உள்ள உறுதிச் சிட்டை வடிவமைப்பு உதாரணம் மட்டும். இந்தப் பக்கத்தில் எதுவும் உண்மையான நிகழ்வுடன் ஒப்பிடப்படவில்லை.',
    },
  'Demonstration of a coastal train notice': {
    si: 'වෙරළ දුම්රිය දැනුම්දීමක ආදර්ශනය',
    ta: 'கரையோர ரயில் அறிவிப்பின் செயல்விளக்கம்',
  },
  'Use this card to see how a train alert would be listed. It is not an incident report.': {
    si: 'දුම්රිය දැනුම්දීමක් ලැයිස්තුගත වන ආකාරය බලන්න. මෙය සිදුවීම් වාර්තාවක් නොවේ.',
    ta: 'ரயில் எச்சரிக்கை எப்படிப் பட்டியலிடப்படும் என்று பார்க்கவும். இது சம்பவ அறிக்கை அல்ல.',
  },
  'Demonstration of a long-distance bus notice': {
    si: 'දිගු දුර බස් දැනුම්දීමක ආදර්ශනය',
    ta: 'நீண்டதூரப் பேருந்து அறிவிப்பின் செயல்விளக்கம்',
  },
  'This sample exists so search by location can return a matching card.': {
    si: 'ස්ථානය අනුව සෙවීමට ගැළපෙන කාඩ්පතක් ලැබෙන පිණිස මෙම නියැදිය ඇත.',
    ta: 'இடம் வாரியான தேடல் பொருந்தும் அட்டையைத் தருவதற்காக இந்த மாதிரி உள்ளது.',
  },
  'Demonstration of a hill-country notice': {
    si: 'කඳුකර දැනුම්දීමක ආදර්ශනය',
    ta: 'மலைநாட்டு அறிவிப்பின் செயல்விளக்கம்',
  },
  'This is a layout sample for Ella. It is not a verified or live report.': {
    si: 'ඇල්ල සඳහා පිරිසැලසුම් නියැදියකි. තහවුරු කළ හෝ සජීවී වාර්තාවක් නොවේ.',
    ta: 'எல்லவுக்கான அமைப்பு மாதிரி. உறுதிசெய்யப்பட்ட அல்லது நேரலை அறிக்கை அல்ல.',
  },
  'The RouteMate server could not be reached. Start the backend and try again.': {
    si: 'RouteMate සේවාදායකයට ළඟා විය නොහැකි විය. පසුබිම් සේවාව ආරම්භ කර නැවත උත්සාහ කරන්න.',
    ta: 'RouteMate சேவையகத்தை அடைய முடியவில்லை. பின்புல சேவையைத் தொடங்கி மீண்டும் முயலவும்.',
  },
  'The server returned a response that was not valid JSON.': {
    si: 'සේවාදායකය වලංගු නොවන පිළිතුරක් එව්වේය.',
    ta: 'சேவையகம் செல்லுபடியாகாத பதிலை அனுப்பியது.',
  },
  'The request could not be completed.': {
    si: 'ඉල්ලීම සම්පූර්ණ කළ නොහැකි විය.',
    ta: 'கோரிக்கையை முடிக்க முடியவில்லை.',
  },
  'The server returned an empty response.': {
    si: 'සේවාදායකය හිස් පිළිතුරක් එව්වේය.',
    ta: 'சேவையகம் காலியான பதிலை அனுப்பியது.',
  },
  'Schedules could not be loaded. Check that the backend is running.': {
    si: 'කාලසටහන් පූරණය කළ නොහැකි විය. පසුබිම් සේවාව ක්‍රියාත්මක දැයි බලන්න.',
    ta: 'அட்டவணைகளை ஏற்ற முடியவில்லை. பின்புல சேவை இயங்குகிறதா என்று பார்க்கவும்.',
  },
  'Locations could not be loaded from the server.': {
    si: 'ස්ථාන සේවාදායකයෙන් පූරණය කළ නොහැකි විය.',
    ta: 'இடங்களைச் சேவையகத்திலிருந்து ஏற்ற முடியவில்லை.',
  },
  'The journey search could not be completed. Check that the backend is running.': {
    si: 'ගමන් සෙවීම සම්පූර්ණ කළ නොහැකි විය. පසුබිම් සේවාව ක්‍රියාත්මක දැයි බලන්න.',
    ta: 'பயணத் தேடலை முடிக்க முடியவில்லை. பின்புல சேவை இயங்குகிறதா என்று பார்க்கவும்.',
  },
  'No demonstration journey was found for this search.': {
    si: 'මෙම සෙවීමට ආදර්ශන ගමනක් හමු නොවීය.',
    ta: 'இந்தத் தேடலுக்குச் செயல்விளக்கப் பயணம் கிடைக்கவில்லை.',
  },
  'Stops could not be loaded. Check that the backend is running.': {
    si: 'නැවතුම් පූරණය කළ නොහැකි විය. පසුබිම් සේවාව ක්‍රියාත්මක දැයි බලන්න.',
    ta: 'நிறுத்தங்களை ஏற்ற முடியவில்லை. பின்புல சேவை இயங்குகிறதா என்று பார்க்கவும்.',
  },
  'Passenger reports could not be loaded.': {
    si: 'මගී වාර්තා පූරණය කළ නොහැකි විය.',
    ta: 'பயணி அறிக்கைகளை ஏற்ற முடியவில்லை.',
  },
  'Stops and services could not be loaded.': {
    si: 'නැවතුම් සහ සේවා පූරණය කළ නොහැකි විය.',
    ta: 'நிறுத்தங்களையும் சேவைகளையும் ஏற்ற முடியவில்லை.',
  },
  'Choose a service or a stop, or both.': {
    si: 'සේවාවක් හෝ නැවතුමක්, නැතහොත් දෙකම තෝරන්න.',
    ta: 'ஒரு சேவையையோ நிறுத்தத்தையோ அல்லது இரண்டையும் தேர்ந்தெடுக்கவும்.',
  },
  'Description must be 240 characters or fewer.': {
    si: 'විස්තරය අකුරු 240 ක් හෝ ඊට අඩු විය යුතුය.',
    ta: 'விவரம் 240 எழுத்துகளுக்குள் இருக்க வேண்டும்.',
  },
  'Report submitted successfully. It is pending review.': {
    si: 'වාර්තාව යොමු විය. එය සමාලෝචනය බලා සිටී.',
    ta: 'அறிக்கை சமர்ப்பிக்கப்பட்டது. இது மதிப்பாய்வுக்காகக் காத்திருக்கிறது.',
  },
  'The report could not be submitted. Please try again.': {
    si: 'වාර්තාව යොමු කළ නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.',
    ta: 'அறிக்கையைச் சமர்ப்பிக்க முடியவில்லை. மீண்டும் முயலவும்.',
  },
  'Please keep the question under 1000 characters.': {
    si: 'ප්‍රශ්නය අකුරු 1000 ට අඩුවෙන් තබන්න.',
    ta: 'கேள்வியை 1000 எழுத்துகளுக்குள் வைக்கவும்.',
  },
  'The assistant could not reply. Please try again.': {
    si: 'සහායකයාට පිළිතුරු දිය නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.',
    ta: 'உதவியாளரால் பதிலளிக்க முடியவில்லை. மீண்டும் முயலவும்.',
  },
  'Select a starting location from the suggestions.': {
    si: 'යෝජනා අතරින් ආරම්භක ස්ථානයක් තෝරන්න.',
    ta: 'பரிந்துரைகளிலிருந்து தொடக்க இடத்தைத் தேர்ந்தெடுக்கவும்.',
  },
  'Enter a starting location.': {
    si: 'ආරම්භක ස්ථානයක් ඇතුළත් කරන්න.',
    ta: 'தொடக்க இடத்தை உள்ளிடவும்.',
  },
  'Select a destination from the suggestions.': {
    si: 'යෝජනා අතරින් ගමනාන්තයක් තෝරන්න.',
    ta: 'பரிந்துரைகளிலிருந்து சேருமிடத்தைத் தேர்ந்தெடுக்கவும்.',
  },
  'Enter a destination.': {
    si: 'ගමනාන්තයක් ඇතුළත් කරන්න.',
    ta: 'சேருமிடத்தை உள்ளிடவும்.',
  },
  'Starting location and destination must be different.': {
    si: 'ආරම්භක ස්ථානය සහ ගමනාන්තය වෙනස් විය යුතුය.',
    ta: 'தொடக்க இடமும் சேருமிடமும் வேறுபட்டிருக்க வேண்டும்.',
  },
  'Choose a travel date.': {
    si: 'ගමන් දිනයක් තෝරන්න.',
    ta: 'பயணத் தேதியைத் தேர்ந்தெடுக்கவும்.',
  },
  'Travel date cannot be in the past.': {
    si: 'ගමන් දිනය අතීතයේ විය නොහැක.',
    ta: 'பயணத் தேதி கடந்த நாள் இருக்கக்கூடாது.',
  },
  'Please complete the highlighted fields before searching.': {
    si: 'සෙවීමට පෙර උද්දීපනය කළ ක්ෂේත්‍ර සම්පූර්ණ කරන්න.',
    ta: 'தேடுவதற்கு முன் குறிக்கப்பட்ட இடங்களை நிரப்பவும்.',
  },
  'No matching stops. Choose a name from the list.': {
    si: 'ගැළපෙන නැවතුම් නැත. ලැයිස්තුවෙන් නමක් තෝරන්න.',
    ta: 'பொருந்தும் நிறுத்தங்கள் இல்லை. பட்டியலிலிருந்து ஒரு பெயரைத் தேர்ந்தெடுக்கவும்.',
  },
  'Duration unavailable': { si: 'කාලය නොමැත', ta: 'நேரம் இல்லை' },
  'Approximate demonstration position': {
    si: 'ආසන්න ආදර්ශන ස්ථානය',
    ta: 'தோராயமான செயல்விளக்க இடம்',
  },
  'Shown from supplied coordinates': {
    si: 'ලබා දුන් ඛණ්ඩාංකවලින් පෙන්වයි',
    ta: 'வழங்கப்பட்ட ஆயத்தொலைவுகளிலிருந்து காட்டப்படுகிறது',
  },
  'Not shown': { si: 'නොපෙන්වයි', ta: 'காட்டப்படவில்லை' },
  'Listed demonstration service': { si: 'ලැයිස්තුගත ආදර්ශන සේවාව', ta: 'பட்டியலிடப்பட்ட செயல்விளக்க சேவை' },
  'No service selected': { si: 'සේවාවක් තෝරා නැත', ta: 'சேவை தேர்வு செய்யப்படவில்லை' },
  'Listed demonstration stop': { si: 'ලැයිස්තුගත ආදර්ශන නැවතුම', ta: 'பட்டியலிடப்பட்ட செயல்விளக்க நிறுத்தம்' },
  'No stop selected': { si: 'නැවතුමක් තෝරා නැත', ta: 'நிறுத்தம் தேர்வு செய்யப்படவில்லை' },
  'Pending Review': { si: 'සමාලෝචනය බලා සිටී', ta: 'மதிப்பாய்வு நிலுவையில்' },
  Delay: { si: 'ප්‍රමාදය', ta: 'தாமதம்' },
  Cancellation: { si: 'අවලංගු කිරීම', ta: 'ரத்து' },
  Overcrowding: { si: 'අධික තදබදය', ta: 'நெரிசல்' },
  'Route change': { si: 'මාර්ග වෙනස්වීම', ta: 'வழி மாற்றம்' },
  'Route Change': { si: 'මාර්ග වෙනස්වීම', ta: 'வழி மாற்றம்' },
  Other: { si: 'වෙනත්', ta: 'மற்றவை' },
  'Demonstration report': { si: 'ආදර්ශන වාර්තාව', ta: 'செயல்விளக்க அறிக்கை' },
  'Pending verification': { si: 'තහවුරු කිරීම බලා සිටී', ta: 'சரிபார்ப்பு நிலுவையில்' },
  'Verified report': { si: 'තහවුරු කළ වාර්තාව', ta: 'உறுதிசெய்யப்பட்ட அறிக்கை' },
  'A Sri Lankan bus parked near Galle Fort': {
    si: 'ගාලු කොටුව අසල නවතා ඇති ශ්‍රී ලාංකික බසයක්',
    ta: 'காலிக் கோட்டை அருகே நிறுத்தப்பட்ட இலங்கைப் பேருந்து',
  },
  'A Sri Lanka Railways train on the line near Jaffna': {
    si: 'යාපනය අසල මාර්ගයේ ශ්‍රී ලංකා දුම්රියක්',
    ta: 'யாழ்ப்பாணம் அருகே பாதையில் இலங்கை ரயில்',
  },
  'The Nine Arch Bridge in Ella, surrounded by forest': {
    si: 'ඇල්ලේ නව ආරුක්කු පාලම, වනයෙන් වටවී ඇත',
    ta: 'எல்லாவில் காடு சூழ்ந்த ஒன்பது வளைவுப் பாலம்',
  },
  'The Temple of the Sacred Tooth Relic in Kandy': {
    si: 'මහනුවර ශ්‍රී දළදා මාළිගාව',
    ta: 'கண்டியில் புனிதப் பல்லின் கோயில்',
  },
  'The lighthouse on the ramparts of Galle Fort': {
    si: 'ගාලු කොටුවේ ප්‍රාකාරයේ ප්‍රදීපාගාරය',
    ta: 'காலிக் கோட்டை மதிலின் கலங்கரை விளக்கம்',
  },
  'Tea plantations on the hills near Nuwara Eliya': {
    si: 'නුවරඑළිය අසල කඳුකරයේ තේ වතු',
    ta: 'நுவரெலியா அருகே மலைகளில் தேயிலைத் தோட்டங்கள்',
  },
  'Sigiriya rock rising above the surrounding forest': {
    si: 'අවට වනයට ඉහළින් නැගෙන සීගිරි පර්වතය',
    ta: 'சுற்றியுள்ள காட்டுக்கு மேல் உயரும் சீகிரியாப் பாறை',
  },
  'The reclining stone figure at Gal Vihara in Polonnaruwa': {
    si: 'පොළොන්නරුවේ ගල් විහාරයේ හෙළින පිළිමය',
    ta: 'பொலன்னறுவை கல் விகாரையின் படுத்த கற்சிலை',
  },
  'Hill country': { si: 'කඳුකරය', ta: 'மலைநாடு' },
  'Lake city': { si: 'විල් නගරය', ta: 'ஏரி நகரம்' },
  'Fort coast': { si: 'කොටු වෙරළ', ta: 'கோட்டைக் கரை' },
  'Tea country': { si: 'තේ රට', ta: 'தேயிலை நாடு' },
  'Rock fortress': { si: 'පර්වත බලකොටුව', ta: 'பாறைக் கோட்டை' },
  'Ancient city': { si: 'පුරාණ නගරය', ta: 'பண்டைய நகரம்' },
}

const sortedKeys = Object.keys(phrases).sort((left, right) => right.length - left.length)

const queryAliases: Array<[string, string]> = [
  ['සිට', ' from '],
  ['දක්වා', ' to '],
  ['වෙත', ' to '],
  ['இலிருந்து', ' from '],
  ['இருந்து', ' from '],
  ['வரை', ' to '],
  ['பேருந்து', ' bus '],
  ['රயில்', ' train '],
  ['ரயில்', ' train '],
  ['தொடருந்து', ' train '],
  ['දුම්රිය', ' train '],
  ['බස්', ' bus '],
]

function replaceLoose(text: string, phrase: string, replacement: string): string {
  const lower = text.toLowerCase()
  const needle = phrase.toLowerCase()
  let result = ''
  let cursor = 0
  while (cursor < text.length) {
    const index = lower.indexOf(needle, cursor)
    if (index < 0) {
      result += text.slice(cursor)
      break
    }
    const before = index > 0 ? text[index - 1] : ''
    const afterIndex = index + phrase.length
    const after = afterIndex < text.length ? text[afterIndex] : ''
    const boundaryBefore = before === '' || !/[A-Za-z0-9]/.test(before)
    const boundaryAfter = after === '' || !/[A-Za-z0-9]/.test(after)
    if (boundaryBefore && boundaryAfter) {
      result += text.slice(cursor, index) + replacement
      cursor = afterIndex
    } else {
      result += text.slice(cursor, index + 1)
      cursor = index + 1
    }
  }
  return result
}

function translateDuration(text: string, language: Exclude<LanguageCode, 'en'>): string {
  if (language === 'si') {
    return text
      .replace(/\b1 hour\b/g, 'පැය 1')
      .replace(/\b(\d+) hours\b/g, 'පැය $1')
      .replace(/\b1 minute\b/g, 'මිනිත්තු 1')
      .replace(/\b(\d+) minutes\b/g, 'මිනිත්තු $1')
  }
  return text
    .replace(/\b1 hour\b/g, '1 மணி')
    .replace(/\b(\d+) hours\b/g, '$1 மணி')
    .replace(/\b1 minute\b/g, '1 நிமிடம்')
    .replace(/\b(\d+) minutes\b/g, '$1 நிமிடங்கள்')
}

function translateJourneyLines(text: string, language: Exclude<LanguageCode, 'en'>): string {
  const withLegs = text.replace(
    /(\d+)\. (Bus|Train) ([^:]+): (.+?) (\d{2}:\d{2}) to (.+?) (\d{2}:\d{2})\./g,
    (_match, index: string, kind: string, service: string, origin: string, departs: string, destination: string, arrives: string) => {
      const mode = kind === 'Bus' ? phrases.Bus[language] : phrases.Train[language]
      if (language === 'si') {
        return `${index}. ${mode} ${service}: ${origin} ${departs} ට පිටත් වී ${destination} ${arrives} ට ළඟා වේ.`
      }
      return `${index}. ${mode} ${service}: ${origin} ${departs} மணிக்குப் புறப்பட்டு ${destination} ${arrives} மணிக்குச் சேரும்.`
    },
  )
  return withLegs.replace(
    /Change at (.+?)\. Waiting time: ([^.]+)\./g,
    (_match, place: string, wait: string) =>
      language === 'si'
        ? `${place} දී මාරු වන්න. රැඳී සිටින කාලය: ${wait}.`
        : `${place} இல் மாறவும். காத்திருப்பு நேரம்: ${wait}.`,
  )
}

export function translatePhrase(text: string, language: LanguageCode): string {
  if (!text || language === 'en') return text
  const exact = phrases[text]
  if (exact) return exact[language]
  let next = translateJourneyLines(text, language)
  next = translateDuration(next, language)
  for (const key of sortedKeys) {
    if (next.toLowerCase().includes(key.toLowerCase())) {
      next = replaceLoose(next, key, phrases[key][language])
    }
  }
  return next
}

const reversePhrases = sortedKeys.flatMap((key) => [
  [phrases[key].si, key] as const,
  [phrases[key].ta, key] as const,
]).sort((left, right) => right[0].length - left[0].length)

export function toEnglishQuery(text: string): string {
  let next = text
  for (const [localized, english] of reversePhrases) {
    if (localized && next.includes(localized)) next = next.split(localized).join(english)
  }
  for (const [localized, english] of queryAliases) {
    if (next.includes(localized)) next = next.split(localized).join(english)
  }
  return next
}
