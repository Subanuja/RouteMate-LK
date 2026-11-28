/**
 * Turns the local assistant's English reply into Sinhala or Tamil.
 * English stays unchanged so the existing checks keep their exact wording.
 */

import { toEnglishQuery, translatePhrase } from '../../../client/src/i18n/glossary.ts'

const fixed = {
  'Hello! Welcome to RouteMate. How can I help you today?': {
    si: 'ආයුබෝවන්! RouteMate වෙත සාදරයෙන් පිළිගනිමු. අද මම ඔබට උදව් කරන්නේ කෙසේද?',
    ta: 'வணக்கம்! RouteMate-க்கு வரவேற்கிறோம். இன்று நான் உங்களுக்கு எப்படி உதவலாம்?',
  },
  "I'm doing great! Thanks for asking. Where would you like to travel today?": {
    si: 'මම හොඳින් සිටිමි! ඇසීමට ස්තූතියි. අද ඔබ යන්න කැමති කොහේටද?',
    ta: 'நான் நன்றாக இருக்கிறேன்! கேட்டதற்கு நன்றி. இன்று நீங்கள் எங்கே பயணிக்க விரும்புகிறீர்கள்?',
  },
  "I'm RouteMate AI, your smart travel companion for exploring Sri Lanka.": {
    si: 'මම RouteMate AI, ශ්‍රී ලංකාව ගවේෂණය කිරීමට ඔබේ බුද්ධිමත් ගමන් සගයා.',
    ta: 'நான் RouteMate AI, இலங்கையை ஆராயும் உங்கள் திறமையான பயணத் துணை.',
  },
  'I can help you discover bus and train routes, explore Sri Lankan universities, understand available transport options and plan your journeys.':
    {
      si: 'බස් සහ දුම්රිය මාර්ග සොයා ගැනීමට, ශ්‍රී ලාංකික විශ්වවිද්‍යාල බැලීමට, ප්‍රවාහන විකල්ප තේරුම් ගැනීමට, සහ ගමන් සැලසුම් කිරීමට මට උදව් කළ හැක.',
      ta: 'பேருந்து மற்றும் ரயில் வழிகளைக் கண்டறிய, இலங்கைப் பல்கலைக்கழகங்களைப் பார்க்க, போக்குவரத்து தேர்வுகளைப் புரிந்துகொள்ள, மற்றும் பயணங்களைத் திட்டமிட நான் உதவலாம்.',
    },
  "You're very welcome! Have a wonderful day and safe travels!": {
    si: 'සාදරයෙන් පිළිගනිමු! සුභ දවසක් සහ ආරක්ෂිත ගමනක් වේවා!',
    ta: 'மகிழ்ச்சியுடன் வரவேற்கிறேன்! அருமையான நாளும் பாதுகாப்பான பயணமும் அமையட்டும்!',
  },
  'Public transportation means shared buses and trains that many people can use. I can compare demonstration journeys in RouteMate. I do not have a live timetable or live delay feed.':
    {
      si: 'පොදු ප්‍රවාහනය යනු බොහෝ දෙනෙකුට භාවිතා කළ හැකි බස් සහ දුම්රිය ය. RouteMate හි ආදර්ශන ගමන් සැසඳිය හැක. මා සතුව සජීවී කාලසටහනක් හෝ සජීවී ප්‍රමාද දත්ත නැත.',
      ta: 'பொதுப் போக்குவரத்து என்பது பலர் பயன்படுத்தும் பேருந்துகளும் ரயில்களும். RouteMate இல் செயல்விளக்கப் பயணங்களை ஒப்பிடலாம். என்னிடம் நேரலை அட்டவணை அல்லது நேரலை தாமதத் தகவல் இல்லை.',
    },
  'A bus usually runs on roads between bus stops. A train runs on a railway between stations. RouteMate can show either one when a demonstration journey exists. I do not invent extra routes.':
    {
      si: 'බසයක් සාමාන්‍යයෙන් බස් නැවතුම් අතර මාර්ගවල දිවේ. දුම්රියක් ස්ථාන අතර දුම්රිය මාර්ගයේ දිවේ. ආදර්ශන ගමනක් ඇති විට RouteMate ඒවා පෙන්වයි. මම අමතර මාර්ග නිර්මාණය නොකරමි.',
      ta: 'பேருந்து பொதுவாக நிறுத்தங்களுக்கு இடையே சாலையில் ஓடும். ரயில் நிலையங்களுக்கு இடையே பாதையில் ஓடும். செயல்விளக்கப் பயணம் இருக்கும்போது RouteMate அதைக் காட்டும். நான் கூடுதல் வழிகளை உருவாக்கமாட்டேன்.',
    },
  'A railway station is where passengers join or leave a train. RouteMate includes demonstration stations such as Colombo Fort, Kandy and Ella.':
    {
      si: 'දුම්රිය ස්ථානය යනු මගීන් දුම්රියට නගින හෝ බසින තැනයි. RouteMate හි කොළඹ කොටුව, මහනුවර, සහ ඇල්ල වැනි ආදර්ශන ස්ථාන ඇත.',
      ta: 'தொடருந்து நிலையம் என்பது பயணிகள் ரயிலில் ஏறும் அல்லது இறங்கும் இடம். RouteMate இல் கொழும்பு கோட்டை, கண்டி, எல்ல போன்ற செயல்விளக்க நிலையங்கள் உள்ளன.',
    },
  'A transfer means you change from one bus or train to another. The demonstration planner allows one transfer, with at least 15 minutes to change.':
    {
      si: 'මාරුවීම යනු එක් බසයකින් හෝ දුම්රියකින් තවත් එකකට මාරු වීමයි. ආදර්ශන සැලසුම්කරු එක් මාරුවීමක් ඉඩ දෙයි. මාරු වීමට අවම වශයෙන් මිනිත්තු 15 ක් ඇත.',
      ta: 'மாற்றம் என்றால் ஒரு பேருந்திலிருந்து அல்லது ரயிலிலிருந்து மற்றொன்றுக்கு மாறுவது. செயல்விளக்கத் திட்டம் ஒரு மாற்றத்தை அனுமதிக்கும். மாற குறைந்தது 15 நிமிடங்கள் இருக்கும்.',
    },
  'I can compare demonstration bus and train options after you name a starting place and a destination. Tell me both places and I will use the RouteMate journey results.':
    {
      si: 'ආරම්භක ස්ථානයක් සහ ගමනාන්තයක් කී පසු ආදර්ශන බස් සහ දුම්රිය විකල්ප සැසඳිය හැක. ස්ථාන දෙකම කියන්න. මම RouteMate ගමන් ප්‍රතිඵල භාවිතා කරමි.',
      ta: 'தொடக்க இடத்தையும் சேருமிடத்தையும் சொன்ன பிறகு செயல்விளக்கப் பேருந்து மற்றும் ரயில் தேர்வுகளை ஒப்பிடலாம். இரண்டு இடங்களையும் சொல்லுங்கள். நான் RouteMate பயண முடிவுகளைப் பயன்படுத்துவேன்.',
    },
  'I can help you explore places already listed in RouteMate, including Ella, Kandy, Galle and Polonnaruwa. That is not an official ranking of attractions. Which place should we look at?':
    {
      si: 'RouteMate හි ඇති ඇල්ල, මහනුවර, ගාල්ල, සහ පොළොන්නරුව ඇතුළු ස්ථාන බැලීමට මට උදව් කළ හැක. එය නිල ශ්‍රේණිගත කිරීමක් නොවේ. අප බලන්නේ කුමන ස්ථානයද?',
      ta: 'RouteMate இல் உள்ள எல்ல, கண்டி, காலி, பொலன்னறுவை உள்ளிட்ட இடங்களைப் பார்க்க நான் உதவலாம். இது அதிகாரப்பூர்வ தரவரிசை அல்ல. எந்த இடத்தைப் பார்ப்போம்?',
    },
  'I am here to help you explore Sri Lanka. Tell me about a trip, a place, or a university, or just ask a question.':
    {
      si: 'ශ්‍රී ලංකාව ගවේෂණය කිරීමට මම මෙහි සිටිමි. ගමනක්, ස්ථානයක්, හෝ විශ්වවිද්‍යාලයක් ගැන කියන්න, නැතහොත් ප්‍රශ්නයක් අසන්න.',
      ta: 'இலங்கையை ஆராய நான் இங்கே இருக்கிறேன். ஒரு பயணம், இடம், அல்லது பல்கலைக்கழகம் பற்றிச் சொல்லுங்கள், அல்லது ஒரு கேள்வி கேளுங்கள்.',
    },
  'I do not have a live timetable, so I cannot say what time the next train leaves or whether a bus is delayed. Tell me a route, such as Colombo to Kandy, and I can show the demonstration times.':
    {
      si: 'මා සතුව සජීවී කාලසටහනක් නැත. ඊළඟ දුම්රිය පිටත් වන වේලාව හෝ බසයක් ප්‍රමාදදැයි මට කිව නොහැක. කොළඹ සිට මහනුවර වැනි මාර්ගයක් කියන්න. ආදර්ශන වේලාවන් පෙන්විය හැක.',
      ta: 'என்னிடம் நேரலை அட்டவணை இல்லை. அடுத்த ரயில் எப்போது புறப்படும் அல்லது பேருந்து தாமதமா என்று சொல்ல முடியாது. கொழும்பிலிருந்து கண்டி போன்ற ஒரு வழியைச் சொல்லுங்கள். செயல்விளக்க நேரங்களைக் காட்டலாம்.',
    },
  'These times are demonstration data, not a live timetable.': {
    si: 'මෙම වේලාවන් ආදර්ශන දත්ත ය. සජීවී කාලසටහනක් නොවේ.',
    ta: 'இந்த நேரங்கள் செயல்விளக்கத் தரவு. நேரலை அட்டவணை அல்ல.',
  },
  'The journey cards below come from the demonstration planner. They are not a live timetable.': {
    si: 'පහත ගමන් කාඩ්පත් ආදර්ශන සැලසුම්කරුගෙන් ය. ඒවා සජීවී කාලසටහනක් නොවේ.',
    ta: 'கீழுள்ள பயண அட்டைகள் செயல்விளக்கத் திட்டத்திலிருந்து வந்தவை. அவை நேரலை அட்டவணை அல்ல.',
  },
  'The demonstration planner found no journey between those stops.': {
    si: 'ආදර්ශන සැලසුම්කරුට එම නැවතුම් අතර ගමනක් හමු නොවීය.',
    ta: 'அந்த நிறுத்தங்களுக்கு இடையே செயல்விளக்கத் திட்டத்திற்குப் பயணம் கிடைக்கவில்லை.',
  },
  'Demonstration schedules only. Not live or officially verified.': {
    si: 'ආදර්ශන කාලසටහන් පමණි. සජීවී හෝ නිල වශයෙන් තහවුරු කළ ඒවා නොවේ.',
    ta: 'செயல்விளக்க அட்டவணைகள் மட்டும். நேரலை அல்லது அதிகாரப்பூர்வமாக உறுதிசெய்யப்பட்டவை அல்ல.',
  },
  'RouteMate records are demonstration data, not a live timetable. General explanations may come from Gemini.':
    {
      si: 'RouteMate වාර්තා ආදර්ශන දත්ත ය. සජීවී කාලසටහනක් නොවේ. සාමාන්‍ය පැහැදිලි කිරීම් Gemini වෙතින් එන්නට පුළුවන.',
      ta: 'RouteMate பதிவுகள் செயல்விளக்கத் தரவு. நேரலை அட்டவணை அல்ல. பொது விளக்கங்கள் Gemini இலிருந்து வரலாம்.',
    },
  'I could not find a demonstration journey for that pair. You can try another combination, such as Colombo and Kandy.':
    {
      si: 'එම යුගලය සඳහා ආදර්ශන ගමනක් හමු නොවීය. කොළඹ සහ මහනුවර වැනි වෙනත් යුගලයක් උත්සාහ කළ හැක.',
      ta: 'அந்த இணைக்குச் செயல்விளக்கப் பயணம் கிடைக்கவில்லை. கொழும்பு மற்றும் கண்டி போன்ற வேறு இணையை முயலலாம்.',
    },
}

function applyFixed(text, language) {
  let next = text
  const entries = Object.entries(fixed).sort((left, right) => right[0].length - left[0].length)
  for (const [english, copy] of entries) {
    if (next.includes(english)) next = next.split(english).join(copy[language])
  }
  return next
}

function applyPatterns(text, language) {
  const si = language === 'si'
  let next = text
  next = next.replace(
    /Understood! I checked the available (.+?) options from (.+?) to (.+?)\./g,
    (_match, mode, from, to) => {
      const localMode =
        mode === 'bus and train'
          ? si
            ? 'බස් සහ දුම්රිය'
            : 'பேருந்து மற்றும் ரயில்'
          : mode === 'bus'
            ? si
              ? 'බස්'
              : 'பேருந்து'
            : mode === 'train'
              ? si
                ? 'දුම්රිය'
                : 'ரயில்'
              : mode
      return si
        ? `${from} සිට ${to} දක්වා ඇති ${localMode} විකල්ප මම බැලුවා.`
        : `${from} இலிருந்து ${to} வரை உள்ள ${localMode} தேர்வுகளைப் பார்த்தேன்.`
    },
  )
  next = next.replace(
    /(\d+)\. (Bus|Train) ([^:]+): departs ([0-9:]+), arrives ([0-9:]+)(?:, about (\d+) minutes)?\./g,
    (_match, index, kind, service, departs, arrives, minutes) => {
      const mode = kind === 'Bus' ? (si ? 'බස්' : 'பேருந்து') : si ? 'දුම්රිය' : 'ரயில்'
      const timing = minutes
        ? si
          ? `, ආසන්න වශයෙන් මිනිත්තු ${minutes}`
          : `, சுமார் ${minutes} நிமிடங்கள்`
        : ''
      return si
        ? `${index}. ${mode} ${service}: ${departs} ට පිටත් වේ, ${arrives} ට ළඟා වේ${timing}.`
        : `${index}. ${mode} ${service}: ${departs} மணிக்குப் புறப்படும், ${arrives} மணிக்குச் சேரும்${timing}.`
    },
  )
  next = next.replace(
    /Great! Where would you like to start before travelling to ([^?]+)\?/g,
    (_match, place) =>
      si
        ? `හොඳයි! ${place} වෙත යාමට පෙර ඔබ ආරම්භ කරන්නේ කොහේ සිටද?`
        : `நல்லது! ${place} செல்வதற்கு முன் எங்கிருந்து தொடங்க விரும்புகிறீர்கள்?`,
  )
  next = next.replace(
    /Great! Where would you like to travel from ([^?]+)\?/g,
    (_match, place) =>
      si
        ? `හොඳයි! ${place} සිට ඔබ යන්න කැමති කොහේටද?`
        : `நல்லது! ${place} இலிருந்து எங்கே பயணிக்க விரும்புகிறீர்கள்?`,
  )
  next = next.replace(
    /The fastest demonstration option takes about (\d+) minutes\. That is for (.+) to (.+)\. These times are demonstration data, not a live timetable\./g,
    (_match, minutes, from, to) =>
      si
        ? `වේගවත්ම ආදර්ශන විකල්පයට මිනිත්තු ${minutes} පමණ ගත වේ. එය ${from} සිට ${to} දක්වා ය. මෙම වේලාවන් ආදර්ශන දත්ත ය. සජීවී කාලසටහනක් නොවේ.`
        : `வேகமான செயல்விளக்கத் தேர்வு சுமார் ${minutes} நிமிடங்கள் எடுக்கும். அது ${from} இலிருந்து ${to} வரை. இந்த நேரங்கள் செயல்விளக்கத் தரவு. நேரலை அட்டவணை அல்ல.`,
  )
  next = next.replace(
    /Sure! I would be happy to help\.( I will look for (bus|train|bus and train) options\.)? Where are you travelling from, and where would you like to go\?/g,
    (_match, _modeSentence, mode) => {
      const modeNote = mode
        ? si
          ? ` මම ${mode} විකල්ප බලමි.`
          : ` நான் ${mode} தேர்வுகளைப் பார்ப்பேன்.`
        : ''
      return si
        ? `ඔව්! මම සතුටින් උදව් කරමි.${modeNote} ඔබ යන්නේ කොහේ සිටද, කොහේටද?`
        : `சரி! நான் மகிழ்ச்சியுடன் உதவுகிறேன்.${modeNote} நீங்கள் எங்கிருந்து, எங்கே பயணிக்கிறீர்கள்?`
    },
  )
  next = next.replace(
    /Here is what I found in RouteMate\./g,
    si ? 'RouteMate හි මට හමු වූ දේ මෙයයි.' : 'RouteMate இல் நான் கண்டது இது.',
  )
  next = next.replace(
    /If you tell me where you are starting and where you want to go, I can look for a demonstration journey\./g,
    si
      ? 'ඔබ ආරම්භ කරන තැන සහ යන්න කැමති තැන කියන්න. ආදර්ශන ගමනක් සොයා බලන්න පුළුවන්.'
      : 'நீங்கள் எங்கிருந்து தொடங்குகிறீர்கள், எங்கே செல்ல விரும்புகிறீர்கள் என்று சொல்லுங்கள். ஒரு செயல்விளக்கப் பயணத்தைத் தேடலாம்.',
  )
  next = next.replace(
    /The demonstration timetable includes (.+) in the same city\. That stop is not the campus gate or a campus shuttle\./g,
    (_match, stop) =>
      si
        ? `ආදර්ශන කාලසටහනේ එම නගරයේ ${stop} ඇත. එම නැවතුම මණ්ඩප දොරටුව හෝ මණ්ඩප ෂටලය නොවේ.`
        : `செயல்விளக்க அட்டவணையில் அதே நகரில் ${stop} உள்ளது. அந்த நிறுத்தம் வளாக வாயில் அல்லது வளாக சிறுபஸ் அல்ல.`,
  )
  next = next.replace(
    /The journey uses (.+), the listed stop in that city\. It is not a campus shuttle\./g,
    (_match, stop) =>
      si
        ? `ගමන එම නගරයේ ලැයිස්තුගත නැවතුම වන ${stop} භාවිතා කරයි. එය මණ්ඩප ෂටලයක් නොවේ.`
        : `பயணம் அந்த நகரின் பட்டியலிடப்பட்ட நிறுத்தமான ${stop} ஐப் பயன்படுத்துகிறது. அது வளாக சிறுபஸ் அல்ல.`,
  )
  next = next.replace(
    /I cannot see a live timetable, so I cannot say which train is next or whether it is delayed\. These are the demonstration times already found:/g,
    si
      ? 'සජීවී කාලසටහනක් මට පෙනෙන්නේ නැත. ඊළඟ දුම්රිය කුමක්ද හෝ එය ප්‍රමාදදැයි මට කිව නොහැක. දැනටමත් හමු වූ ආදර්ශන වේලාවන් මේවාය:'
      : 'நேரலை அட்டவணை எனக்குத் தெரியவில்லை. அடுத்த ரயில் எது அல்லது அது தாமதமா என்று சொல்ல முடியாது. ஏற்கெனவே கிடைத்த செயல்விளக்க நேரங்கள் இவை:',
  )
  return next
}

export function translateAssistantReply(text, language = 'en') {
  if (language !== 'si' && language !== 'ta') return text
  const patterned = applyPatterns(applyFixed(text, language), language)
  return translatePhrase(patterned, language)
}

export { toEnglishQuery }
