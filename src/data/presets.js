export const SUBGENRES = [
  { id: 'folk', label: 'ผีพื้นบ้าน / ศาลร้าง (Folk Horror)' },
  { id: 'urban', label: 'หอพัก / คอนโดในเมือง (Urban Horror)' },
  { id: 'period', label: 'เรือนไทยพีเรียด / อาถรรพ์ (Period Gothic)' },
  { id: 'pov', label: 'มุมมองบุคคลที่ 1 / เรื่องเล่า (First-Person POV)' },
];

export const TONES = [
  { id: 'slow-burn', label: 'หลอนช้าๆ กดดัน (A24 Atmospheric)' },
  { id: 'jump-scare', label: 'ตกใจสลับเงียบ (Classic Thai Scare)' },
  { id: 'eerie-ritual', label: 'ลึกลับ พิธีกรรม (Occult & Ritual)' },
];

export const CAMERA_MOTIONS = [
  { id: 'zoom-in', label: 'Slow Zoom In (ค่อยๆ ซูมเข้า)' },
  { id: 'zoom-out', label: 'Slow Pull Out (ค่อยๆ ถอยออก)' },
  { id: 'pan-left', label: 'Creeping Pan Left (แพนซ้ายช้าๆ)' },
  { id: 'pan-right', label: 'Creeping Pan Right (แพนขวาช้าๆ)' },
  { id: 'handheld', label: 'Handheld Flashlight (กล้องถือส่องไฟ)' },
  { id: 'flash-shock', label: 'Camera Flash Shock (แฟลชกะพริบหลอน)' },
];

export const COLOR_GRADES = [
  { id: 'thai-cold', label: 'ฟิล์มผีไทย (Cold Forest Teal)' },
  { id: 'candlelight', label: 'แสงตะเกียงโบราณ (Warm Amber Dark)' },
  { id: 'blood-moon', label: 'คืนเดือนดับ (Crimson Shadow)' },
  { id: 'monochrome', label: 'ฟิล์มขาวดำอาถรรพ์ (Noir B&W)' },
];

export const PRESET_PROJECTS = [
  {
    id: 'preset-shrine-dancer',
    title: 'นางรำศาลร้าง',
    englishTitle: 'The Abandoned Shrine Dancer',
    subgenre: 'folk',
    tone: 'slow-burn',
    aspectRatio: '16:9',
    logline:
      'ช่างภาพหลงเข้าไปในเรือนไทยร้างกลางป่าและพบกับนางรำชุดไทยโบราณที่หันหลังให้... แต่ทุกครั้งที่แฟลชกล้องกะพริบ เธอกลับขยับเข้ามาใกล้ขึ้นโดยที่เท้าไม่แตะพื้น',
    styleBible:
      'A24 Thai folk horror cinematography, 35mm film grain, misty tropical jungle at night, dim warm oil lamp and harsh flashlight beams, deep emerald shadows, realistic textures, ultra atmospheric, no text',
    thumbnail: '/demo/shot3.jpg',
    shots: [
      {
        id: 's1',
        title: 'เรือนไทยกลางหมอก',
        narration:
          'คืนเดือนดับกลางป่าลึก... ไม่มีใครจำได้ว่าเรือนไม้หลังนี้ถูกทิ้งร้างมานานแค่ไหนแล้ว',
        imagePrompt:
          'Cinematic Thai folk horror film still, ancient weathered wooden Thai teak house deep inside a misty tropical forest at night, eerie dim warm light from a single flickering oil lamp on the porch, twisted banyan tree roots, creeping ground fog, 35mm film grain, no text',
        videoPrompt:
          'Very slow cinematic push-in toward the dimly lit porch of the abandoned Thai teak house, mist drifting across the foreground, oil lamp flame flickering gently',
        sfxNote: 'เสียงจิ้งหรีดกลางคืนค่อยๆ เงียบลง เหลือเพียงเสียงลมหวีดหวิว',
        cameraMotion: 'zoom-in',
        duration: 5,
        imageUrl: '/demo/shot1.jpg',
        videoUrl: '',
        audioUrl: '',
      },
      {
        id: 's2',
        title: 'ศาลไม้และควันธูป',
        narration:
          'แสงไฟฉายสาดไปที่ศาลไม้เก่า... แต่ที่น่าแปลกคือ ธูปหน้าศาลเพิ่งถูกจุดเมื่อไม่กี่นาทีก่อน',
        imagePrompt:
          'Cinematic Thai horror film still, close-up of an ancient mossy wooden Thai spirit house in the dark jungle at night, illuminated by a harsh handheld flashlight beam, faded red and gold silk garlands, curling incense smoke, 35mm film grain, no text',
        videoPrompt:
          'Subtle handheld flashlight wobble illuminating the mossy spirit house, thin wisps of incense smoke rising slowly into the darkness',
        sfxNote: 'เสียงไม้ลั่นเบาๆ ผสมเสียงกระดิ่งลมกระทบกันหนึ่งครั้ง',
        cameraMotion: 'handheld',
        duration: 5,
        imageUrl: '/demo/shot2.jpg',
        videoUrl: '',
        audioUrl: '',
      },
      {
        id: 's3',
        title: 'นางรำที่หันหลังให้',
        narration:
          'แล้วเสียงซอด้วงก็ดังแว่วมาจากศาลา... เธอยืนรำอยู่อย่างสงบนิ่ง หันหลังให้ราวกับรอใครบางคน',
        imagePrompt:
          'Cinematic Thai horror film still, a mysterious traditional Thai classical dancer wearing an antique faded crimson and gold silk costume and tall golden chada headdress, standing barefoot in a misty abandoned wooden pavilion at night, seen from behind with graceful eerie hand posture, dim moonlight, 35mm film grain, no text',
        videoPrompt:
          'Slow eerie dolly-in behind the Thai classical dancer, mist swirling around her bare feet, her fingers slowly curving in traditional Thai dance posture',
        sfxNote: 'เสียงซอด้วงลากยาวแผ่วเบา เสียงฉิ่งตีช้าๆ หนึ่งจังหวะ',
        cameraMotion: 'zoom-in',
        duration: 5,
        imageUrl: '/demo/shot3.jpg',
        videoUrl: '',
        audioUrl: '',
      },
      {
        id: 's4',
        title: 'ทุกครั้งที่แฟลชกะพริบ',
        narration:
          'ผมกดชัตเตอร์อีกครั้ง... แต่ในแสงแฟลชเสี้ยววินาทีนั้น เธอไม่ได้ยืนอยู่ที่เดิมอีกต่อไปแล้ว',
        imagePrompt:
          'Cinematic Thai horror climax, harsh camera flash illuminating an antique Thai golden chada headdress and shadowy traditional dancer suddenly much closer in the wooden pavilion, intense chilling atmosphere, dark shadows, 35mm film grain, no text',
        videoPrompt:
          'Sudden jarring camera flash strobe effect, rapid zoom-in toward the ghostly Thai dancer silhouette, intense horror tension cut to black',
        sfxNote: 'เสียงชัตเตอร์กล้องดัง "แชะ!" ตามด้วยเสียงเบสทุ้มกระแทกแล้วเงียบสนิท',
        cameraMotion: 'flash-shock',
        duration: 5,
        imageUrl: '/demo/shot3.jpg',
        videoUrl: '',
        audioUrl: '',
      },
    ],
  },
  {
    id: 'preset-dont-look-back',
    title: 'อย่าหันหลัง',
    englishTitle: 'Never Look Back',
    subgenre: 'pov',
    tone: 'jump-scare',
    aspectRatio: '9:16',
    logline:
      'มุมมองบุคคลที่ 1 ของคนเดินกลับบ้านผ่านต้นไทรตอนตี 2 กับกฎของคนเฒ่าคนแก่ว่าถ้าได้ยินเสียงหวีดหวิวบนยอดไม้ ห้ามเงยหน้า และห้ามหันหลัง',
    styleBible:
      'First-person POV found-footage Thai rural horror, dark dirt road at 2AM, phone flashlight beam cutting through pitch black night, humid tropical fog, raw realistic digital grain, terrifying shadow scale',
    thumbnail: '/demo/shot2.jpg',
    shots: [
      {
        id: 'p1',
        title: 'ทางเปลี่ยวตอนตีสอง',
        narration:
          'ยายเคยเตือนไว้เสมอว่า ถ้ากลับบ้านดึกผ่านโค้งต้นไทร... ไม่ว่าได้ยินเสียงอะไร ห้ามเงยหน้าเด็ดขาด',
        imagePrompt:
          'First-person POV Thai horror film still, dark rural dirt road in Thailand at 2AM, overgrown tropical trees and giant banyan tree ahead, lit only by a dim shaking smartphone flashlight beam, eerie mist, raw realistic night footage, no text',
        videoPrompt:
          'Shaky first-person walking camera moving down a dark Thai rural road, flashlight beam bobbing nervously',
        sfxNote: 'เสียงฝีเท้าเหยียบกรวด เสียงหมาหอนลากยาวไกลๆ',
        cameraMotion: 'handheld',
        duration: 5,
        imageUrl: '/demo/shot1.jpg',
        videoUrl: '',
        audioUrl: '',
      },
      {
        id: 'p2',
        title: 'เสียงหวีดบนยอดไม้',
        narration:
          'จู่ๆ เสียงจิ้งหรีดก็เงียบกริบ... แล้วเสียงหวีดหวิวแหลมเล็กก็ดังลงมาจากข้างบน',
        imagePrompt:
          'Cinematic Thai horror still, looking toward an ancient banyan tree with hanging roots and faded seven-color Thai ritual cloth wrapped around the trunk at night, dim flashlight beam, eerie darkness above, 35mm film grain, no text',
        videoPrompt:
          'Slow nervous pan upward along the massive banyan tree trunk wrapped in faded Thai ritual ribbons',
        sfxNote: 'เสียงหวีดแหลมแผ่วๆ คล้ายลมเป่าผ่านช่องแคบ (เสียงเปรต)',
        cameraMotion: 'pan-left',
        duration: 5,
        imageUrl: '/demo/shot2.jpg',
        videoUrl: '',
        audioUrl: '',
      },
      {
        id: 'p3',
        title: 'เงาที่ยาวกว่าต้นตาล',
        narration:
          'ผมไม่กล้าหันกลับไปมอง... แต่เงาสีดำที่ทอดยาวพาดผ่านตัวผมไปข้างหน้า มันสูงเลยยอดต้นตาลไปแล้ว',
        imagePrompt:
          'Terrifying Thai horror POV still, an impossibly tall gaunt human-like shadow stretching forward across a dark dirt road under pale moonlight, eerie fog, chilling scale, 35mm film grain, no text',
        videoPrompt:
          'Slow trembling zoom-in on the impossibly long dark shadow stretching across the ground, sudden flash cut to black',
        sfxNote: 'เสียงหัวใจเต้นรัว เสียงฝีเท้าหนักๆ หยุดอยู่ข้างหลังพอดี',
        cameraMotion: 'flash-shock',
        duration: 5,
        imageUrl: '/demo/shot3.jpg',
        videoUrl: '',
        audioUrl: '',
      },
    ],
  },
  {
    id: 'preset-cursed-ranat',
    title: 'ระนาดต้องห้าม',
    englishTitle: 'The Forbidden Ranat',
    subgenre: 'period',
    tone: 'eerie-ritual',
    aspectRatio: '16:9',
    logline:
      'รางระนาดเอกโบราณในเรือนไม้สักที่ถูกคลุมผ้าแดงไว้ เมื่อหลานชายเผลอตีเล่นตอนพลบค่ำ เสียงเพลงไทยเดิมจึงเริ่มบรรเลงเองกลางดึก',
    styleBible:
      'Thai period gothic horror, warm flickering oil lamp candlelight against deep pitch shadows, antique teak wood mansion, crimson ceremonial cloth, curling incense smoke, rich cinematic 35mm texture',
    thumbnail: '/demo/shot1.jpg',
    shots: [
      {
        id: 'r1',
        title: 'เรือนไม้สักต้องห้าม',
        narration:
          'ในเรือนหลังเก่าของคุณทวด มีห้องหนึ่งที่ถูกล็อกกลอนไว้ตลอดห้าสิบปี',
        imagePrompt:
          'Thai period gothic horror film still, interior corridor of an ancient dark teak wood Thai mansion at night, single warm oil lamp casting long shadows across wooden floorboards, drifting dust and incense smoke, 35mm film grain, no text',
        videoPrompt:
          'Slow haunting glide down the dark wooden hallway toward a slightly ajar carved wooden door',
        sfxNote: 'เสียงไม้กระดานลั่นเอี๊ยดอ๊าด เสียงนาฬิกาโบราณเดินช้าๆ',
        cameraMotion: 'zoom-in',
        duration: 5,
        imageUrl: '/demo/shot1.jpg',
        videoUrl: '',
        audioUrl: '',
      },
      {
        id: 'r2',
        title: 'ผ้าแดงที่ถูกเปิดออก',
        narration:
          'ข้างในมีเพียงรางระนาดเอกโบราณ... กับคำสั่งเสียว่า "ห้ามแตะต้องหลังตะวันตกดิน"',
        imagePrompt:
          'Close-up Thai horror still, an antique traditional Thai wooden xylophone (Ranat Ek) half-covered in faded crimson ceremonial cloth inside a dark candlelit room, incense bowl with glowing red embers, 35mm film grain, no text',
        videoPrompt:
          'Slow atmospheric pan across the antique Thai xylophone keys as candlelight flickers over the crimson cloth',
        sfxNote: 'เสียงไม้ระนาดถูกเคาะดังขึ้นเองเบาๆ หนึ่งโน้ต "ก๊อก..."',
        cameraMotion: 'pan-right',
        duration: 5,
        imageUrl: '/demo/shot2.jpg',
        videoUrl: '',
        audioUrl: '',
      },
      {
        id: 'r3',
        title: 'บทเพลงของครูผี',
        narration:
          'เที่ยงคืนตรง... เสียงระนาดดังรัวขึ้นเองจากห้องว่าง และเงาของใครบางคนกำลังนั่งบรรเลงอยู่ตรงนั้น',
        imagePrompt:
          'Chilling Thai gothic horror climax, dark shadowy silhouette of an ancient Thai musician seated in a candlelit wooden room, eerie smoke swirling, dramatic chiaroscuro lighting, 35mm film grain, no text',
        videoPrompt:
          'Tense slow push-in toward the silhouetted figure in the flickering candlelight, sudden flame extinguishes to darkness',
        sfxNote: 'เสียงระนาดรัวเร็วขึ้นเรื่อยๆ ก่อนจะเงียบกริบพร้อมเสียงเป่าเทียนดับ',
        cameraMotion: 'flash-shock',
        duration: 5,
        imageUrl: '/demo/shot3.jpg',
        videoUrl: '',
        audioUrl: '',
      },
    ],
  },
];

/**
 * Generates a structured Thai horror storyboard offline when no Gemini API key is configured.
 */
export function buildOfflineScript({ idea, subgenre, tone, aspectRatio, shotCount }) {
  const cleanIdea = (idea || '').trim() || 'ความลับในบ้านร้างกลางคืน';
  const count = Math.max(3, Math.min(6, Number(shotCount) || 4));
  const demoImages = ['/demo/shot1.jpg', '/demo/shot2.jpg', '/demo/shot3.jpg'];

  const subgenreLabel =
    SUBGENRES.find((s) => s.id === subgenre)?.label || 'ผีพื้นบ้านไทย';

  const templates = [
    {
      title: 'เปิดฉากบรรยากาศอาถรรพ์',
      narration: `ไม่มีใครคาดคิดว่าคืนนี้... เรื่องราวของ "${cleanIdea}" จะเกิดขึ้นจริงกับผม`,
      imagePrompt: `Cinematic Thai horror establishing shot inspired by "${cleanIdea}", ${subgenre} atmosphere, misty dark night in Thailand, eerie dim warm light, deep shadows, 35mm film grain, A24 horror cinematography, no text`,
      videoPrompt: 'Very slow atmospheric camera push-in, creeping fog, flickering dim light',
      sfxNote: 'เสียงลมกลางคืนและเสียงบรรยากาศเงียบสงัดชวนอึดอัด',
      cameraMotion: 'zoom-in',
    },
    {
      title: 'สัญญาณเตือนลึกลับ',
      narration: 'ความเงียบผิดปกติเริ่มคืบคลานเข้ามา พร้อมกลิ่นธูปจางๆ ที่ไม่มีที่มา',
      imagePrompt: `Cinematic Thai horror medium shot, unsettling omen related to "${cleanIdea}", harsh flashlight beam cutting through darkness, curling incense smoke, moody dark textures, 35mm film grain, no text`,
      videoPrompt: 'Subtle handheld flashlight movement scanning the dark shadows slowly',
      sfxNote: 'เสียงเคาะเบาๆ 3 ครั้ง ตามด้วยเสียงกระดิ่งแผ่วไกล',
      cameraMotion: 'handheld',
    },
    {
      title: 'การปรากฏตัวในเงามืด',
      narration: 'หางตาผมเห็นเงาใครบางคนยืนนิ่งอยู่ตรงนั้น... ทั้งที่ที่นี่ไม่ควรมีใครอยู่เลย',
      imagePrompt: `Cinematic Thai horror still, mysterious ghostly silhouette in traditional Thai setting linked to "${cleanIdea}", dim moonlight and mist, eerie stillness, 35mm film grain, no text`,
      videoPrompt: 'Slow creeping pan revealing the motionless silhouette in the mist',
      sfxNote: 'เสียงซอด้วงลากยาวต่ำๆ ผสมเสียงหัวใจเต้นช้าลง',
      cameraMotion: 'pan-left',
    },
    {
      title: 'จังหวะหักมุมสุดหลอน',
      narration: 'วินาทีที่ไฟกะพริบดับลง... เสียงกระซิบก็ดังขึ้นข้างหูผมพอดี',
      imagePrompt: `Intense Thai horror climax still, dramatic sudden flash lighting illuminating a terrifying ghostly presence from "${cleanIdea}", high contrast shadows, chilling atmosphere, 35mm film grain, no text`,
      videoPrompt: 'Sudden jarring flash strobe and quick zoom-in before cutting to pitch black',
      sfxNote: 'เสียงกระแทกเบสทุ้ม (Horror Stinger) แล้วตัดเงียบสนิท',
      cameraMotion: 'flash-shock',
    },
    {
      title: 'เสียงกระซิบก่อนจบ',
      narration: 'และตั้งแต่วินาทีนั้น... ผมก็ไม่กล้าหันกลับไปมองข้างหลังอีกเลย',
      imagePrompt: `Haunting Thai horror final frame, empty dark hallway or misty wooden porch after the apparition vanishes, single fading oil lamp, 35mm film grain, no text`,
      videoPrompt: 'Slow pull-out into darkness as the last dim light flickers out',
      sfxNote: 'เสียงลมหายใจแผ่วๆ ค่อยๆ จางหายไปในความมืด',
      cameraMotion: 'zoom-out',
    },
    {
      title: 'บทส่งท้ายอาถรรพ์',
      narration: 'บางความเชื่อ... ไม่ได้มีไว้ให้พิสูจน์',
      imagePrompt: `Eerie Thai horror epilogue frame, cursed object left behind in total stillness, faint smoke rising, dark shadows, 35mm film grain, no text`,
      videoPrompt: 'Static eerie locked-off camera with faint smoke drifting upward',
      sfxNote: 'เสียงฉิ่งตีปิดท้ายหนึ่งครั้ง ก้องกังวานยาว',
      cameraMotion: 'zoom-in',
    },
  ];

  const shots = templates.slice(0, count).map((tpl, idx) => ({
    id: `custom-${Date.now()}-${idx}`,
    ...tpl,
    duration: 5,
    imageUrl: demoImages[idx % demoImages.length],
    videoUrl: '',
    audioUrl: '',
  }));

  return {
    id: `proj-${Date.now()}`,
    title: cleanIdea.length > 26 ? `${cleanIdea.slice(0, 26)}...` : cleanIdea,
    englishTitle: 'Untitled Thai Horror Short',
    subgenre,
    tone,
    aspectRatio,
    logline: `หนังสั้นสยองขวัญแนว${subgenreLabel} ถ่ายทอดเรื่องราวของ "${cleanIdea}" ในบรรยากาศหลอนแบบไทย`,
    styleBible:
      'Cinematic Thai horror film look, 35mm analog film grain, deep emerald and obsidian shadows, warm flickering oil lamp highlights, misty tropical night, realistic textures, no text',
    thumbnail: demoImages[0],
    shots,
  };
}
