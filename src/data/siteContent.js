function slugifyCreatorName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function createCreatorDetails(photo, rowIndex, photoIndex) {
  const slug = slugifyCreatorName(photo.photographer)
  const ratings = [4.9, 4.8, 5.0, 4.7, 4.9, 4.8]
  const experienceYears = [8, 6, 7, 5, 9, 4]

  return {
    ...photo,
    profileImage: photo.profileImage || `https://i.pravatar.cc/240?u=${slug}`,
    rating: photo.rating || ratings[(rowIndex + photoIndex) % ratings.length],
    experienceYears:
      photo.experienceYears || experienceYears[(rowIndex * 2 + photoIndex) % experienceYears.length],
    instagramUrl: photo.instagramUrl || `https://instagram.com/${slug.replace(/-/g, '')}`,
    portfolioUrl: photo.portfolioUrl || `https://www.${slug}.studio`,
  }
}

export const portfolioCategories = [
  {
    name: 'Weddings',
    description: 'Full-day celebrations with layered storytelling and emotional highlights.',
    image:
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'ROM',
    description: 'Elegant registration of marriage sessions with a clean editorial finish.',
    image:
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Portraits',
    description: 'Timeless personal portraits that feel natural, warm, and polished.',
    image:
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Events',
    description: 'Corporate and private event coverage with clean documentation and key moments.',
    image:
      'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Lifestyle',
    description: 'Relaxed day-in-the-life sessions with candid direction and soft storytelling.',
    image:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80',
  },
]

const rawEventShowcaseRows = [
  {
    name: 'Weddings & Couples',
    description: 'Romantic ceremonies, engagement stories, and intimate couple portraits with cinematic direction.',
    photos: [
      {
        image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
        title: 'Golden-hour vows',
        photographer: 'Alya Raman',
        role: 'Wedding Photographer',
        location: 'Orchard',
        specialty: 'Editorial wedding storytelling',
        whatTheyDo: 'Captures full wedding days, couple sessions, and quiet in-between moments with soft direction.',
      },
      {
        image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
        title: 'Garden reception',
        photographer: 'Kai Menon',
        role: 'Wedding Videographer',
        location: 'Marina Bay',
        specialty: 'Motion-led ceremony films',
        whatTheyDo: 'Creates emotional highlight films and social-ready edits for destination weddings and ROMs.',
      },
      {
        image: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=1200&q=80',
        title: 'After-ceremony portrait',
        photographer: 'Sarah Ho',
        role: 'Couples Photographer',
        location: 'Jurong East',
        specialty: 'Natural posing and candid prompts',
        whatTheyDo: 'Photographs proposals, engagement sessions, and wedding portraits with relaxed guidance.',
      },
      {
        image: 'https://images.unsplash.com/photo-1525258946800-98cfd641d0de?auto=format&fit=crop&w=1200&q=80',
        title: 'City elopement',
        photographer: 'Daniel Teo',
        role: 'Elopement Photographer',
        location: 'Singapore',
        specialty: 'Urban ceremonies and travel couples',
        whatTheyDo: 'Covers city elopements, courthouse vows, and compact wedding celebrations with a modern look.',
      },
      {
        image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80',
        title: 'ROM details',
        photographer: 'Nadia Yusuf',
        role: 'ROM Photographer',
        location: 'Tanjong Pagar',
        specialty: 'Clean, timeless registration sessions',
        whatTheyDo: 'Documents ROM events with elegant detail shots, family portraits, and quick-turnaround galleries.',
      },
      {
        image: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
        title: 'Sunset couple walk',
        photographer: 'Marcus Lim',
        role: 'Wedding Photographer',
        location: 'Sentosa',
        specialty: 'Destination weddings and beach portraits',
        whatTheyDo: 'Shoots destination celebrations and sunset portraits with a polished, airy style.',
      },
    ],
  },
  {
    name: 'Family & Personal Milestones',
    description: 'Meaningful family sessions, maternity portraits, birthdays, and milestone celebrations.',
    photos: [
      {
        image: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1200&q=80',
        title: 'Family picnic',
        photographer: 'Iris Chen',
        role: 'Family Photographer',
        location: 'Orchard',
        specialty: 'Warm lifestyle family sessions',
        whatTheyDo: 'Photographs growing families, newborns, and birthdays with gentle prompts and documentary candids.',
      },
      {
        image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80',
        title: 'Maternity glow',
        photographer: 'Hana Idris',
        role: 'Portrait Photographer',
        location: 'Raffles Place',
        specialty: 'Maternity and motherhood portraits',
        whatTheyDo: 'Creates personal milestone sessions with soft styling support and comfortable direction.',
      },
      {
        image: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=1200&q=80',
        title: 'Birthday candle moment',
        photographer: 'Aqil Rahman',
        role: 'Event Photographer',
        location: 'Tanjong Pagar',
        specialty: 'Birthday parties and home celebrations',
        whatTheyDo: 'Covers birthdays, baby showers, and personal milestone events with vibrant candid coverage.',
      },
      {
        image: 'https://images.unsplash.com/photo-1519340333755-c1aa5571fd46?auto=format&fit=crop&w=1200&q=80',
        title: 'Generational portrait',
        photographer: 'Megan Lee',
        role: 'Family Photographer',
        location: 'Marina Bay',
        specialty: 'Extended family storytelling',
        whatTheyDo: 'Helps large families organise natural portraits and documentary-style gatherings.',
      },
      {
        image: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1200&q=80',
        title: 'Graduation celebration',
        photographer: 'Zayne Koh',
        role: 'Milestone Photographer',
        location: 'Jurong East',
        specialty: 'Graduation and achievement shoots',
        whatTheyDo: 'Shoots personal achievement sessions, graduation portraits, and styled family milestones.',
      },
      {
        image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1200&q=80',
        title: 'Newborn close-up',
        photographer: 'Lina Joseph',
        role: 'Newborn Photographer',
        location: 'Katong',
        specialty: 'Home-based newborn sessions',
        whatTheyDo: 'Documents newborns and first-year family moments in calm home environments.',
      },
    ],
  },
  {
    name: 'Corporate & Business Events',
    description: 'Conferences, launches, networking sessions, and executive coverage for business teams.',
    photos: [
      {
        image: 'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1200&q=80',
        title: 'Keynote stage',
        photographer: 'Ravi Tan',
        role: 'Corporate Event Photographer',
        location: 'Orchard',
        specialty: 'Conference documentation',
        whatTheyDo: 'Covers keynote talks, networking, sponsor moments, and branded event galleries for corporate clients.',
      },
      {
        image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
        title: 'Networking room',
        photographer: 'Elise Wong',
        role: 'Corporate Videographer',
        location: 'Bugis',
        specialty: 'Brand recap videos',
        whatTheyDo: 'Produces conference recaps, speaker interviews, and event highlight cuts for internal and external marketing.',
      },
      {
        image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
        title: 'Boardroom coverage',
        photographer: 'Noah Singh',
        role: 'Business Photographer',
        location: 'One-North',
        specialty: 'Executive events and PR',
        whatTheyDo: 'Photographs leadership events, investor meetings, and formal business gatherings with clean composition.',
      },
      {
        image: 'https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?auto=format&fit=crop&w=1200&q=80',
        title: 'Product launch crowd',
        photographer: 'Carmen Goh',
        role: 'Launch Event Photographer',
        location: 'Clarke Quay',
        specialty: 'Retail and product launches',
        whatTheyDo: 'Captures launch energy, activations, guest interactions, and brand signage for PR use.',
      },
      {
        image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80',
        title: 'Awards ceremony',
        photographer: 'Faris Ahmad',
        role: 'Corporate Photographer',
        location: 'Marina South',
        specialty: 'Awards nights and gala dinners',
        whatTheyDo: 'Shoots corporate dinners, stage presentations, and recognition moments with fast delivery options.',
      },
      {
        image: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80',
        title: 'Team workshop',
        photographer: 'Jade Vincent',
        role: 'Event Storyteller',
        location: 'Holland Village',
        specialty: 'Company culture coverage',
        whatTheyDo: 'Documents workshops, team-building, and behind-the-scenes office events in a human way.',
      },
    ],
  },
  {
    name: 'Commercial & Brand',
    description: 'Campaigns, lookbooks, product stories, and branded visuals for businesses and creators.',
    photos: [
      {
        image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80',
        title: 'Campaign hero shot',
        photographer: 'Sophie Ganesan',
        role: 'Commercial Photographer',
        location: 'Orchard',
        specialty: 'Fashion and editorial campaigns',
        whatTheyDo: 'Builds campaign visuals, lookbooks, and launch assets for lifestyle and fashion brands.',
      },
      {
        image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80',
        title: 'Styled product flatlay',
        photographer: 'Ivy Tan',
        role: 'Product Photographer',
        location: 'Marina Bay',
        specialty: 'E-commerce and social content',
        whatTheyDo: 'Shoots clean product packs, detail shots, and social-first content for growing brands.',
      },
      {
        image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80',
        title: 'Retail lifestyle scene',
        photographer: 'Hazel Lim',
        role: 'Brand Photographer',
        location: 'Jurong East',
        specialty: 'Lifestyle commerce imagery',
        whatTheyDo: 'Creates campaign images that show products in use for ads, websites, and seasonal launches.',
      },
      {
        image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=80',
        title: 'Beauty brand portrait',
        photographer: 'Aiden Chua',
        role: 'Commercial Videographer',
        location: 'Mont Kiara',
        specialty: 'Beauty and creator campaigns',
        whatTheyDo: 'Produces short campaign videos, brand interviews, and portrait-led launch content.',
      },
      {
        image: 'https://images.unsplash.com/photo-1514996937319-344454492b37?auto=format&fit=crop&w=1200&q=80',
        title: 'Cafe branding story',
        photographer: 'Mira Low',
        role: 'Food & Brand Photographer',
        location: 'Chinatown',
        specialty: 'Hospitality brand shoots',
        whatTheyDo: 'Photographs hospitality spaces, menus, and owner stories for websites and social media.',
      },
      {
        image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80',
        title: 'Signature product close-up',
        photographer: 'Kenji Yap',
        role: 'Product Storyteller',
        location: 'Bugis',
        specialty: 'Studio product visuals',
        whatTheyDo: 'Creates commercial product shots with strong art direction for launches and catalogues.',
      },
    ],
  },
  {
    name: 'Social & Cultural Events',
    description: 'Festivals, community gatherings, traditional ceremonies, and meaningful public celebrations.',
    photos: [
      {
        image: 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=1200&q=80',
        title: 'Festival colours',
        photographer: 'Reena Pillai',
        role: 'Cultural Event Photographer',
        location: 'Orchard',
        specialty: 'Festivals and public celebrations',
        whatTheyDo: 'Documents cultural festivals, public ceremonies, and community gatherings with immersive storytelling.',
      },
      {
        image: 'https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?auto=format&fit=crop&w=1200&q=80',
        title: 'Street celebration',
        photographer: 'Amir Haziq',
        role: 'Documentary Photographer',
        location: 'George Town',
        specialty: 'Street culture and human moments',
        whatTheyDo: 'Captures movement, performances, and local atmosphere during public cultural events.',
      },
      {
        image: 'https://images.unsplash.com/photo-1516302752625-fcc3c50ae61f?auto=format&fit=crop&w=1200&q=80',
        title: 'Traditional performance',
        photographer: 'Shanice Ooi',
        role: 'Event Videographer',
        location: 'Ipoh',
        specialty: 'Live cultural showcases',
        whatTheyDo: 'Films cultural showcases, stage traditions, and ceremonial events for organisers and communities.',
      },
      {
        image: 'https://images.unsplash.com/photo-1504704911898-68304a7d2807?auto=format&fit=crop&w=1200&q=80',
        title: 'Community gathering',
        photographer: 'Farah Nordin',
        role: 'Community Photographer',
        location: 'Seremban',
        specialty: 'People-first event coverage',
        whatTheyDo: 'Focuses on people, rituals, and atmosphere across cultural and community-led events.',
      },
      {
        image: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1200&q=80',
        title: 'Night lights event',
        photographer: 'Owen Cheah',
        role: 'Festival Photographer',
        location: 'Jurong East',
        specialty: 'Low-light public events',
        whatTheyDo: 'Shoots outdoor events, crowd scenes, and low-light festivities with punchy, vivid edits.',
      },
      {
        image: 'https://images.unsplash.com/photo-1511795409834-432f31197b2d?auto=format&fit=crop&w=1200&q=80',
        title: 'Ceremony details',
        photographer: 'Nurin Salleh',
        role: 'Ceremony Photographer',
        location: 'Raffles Place',
        specialty: 'Formal and cultural rituals',
        whatTheyDo: 'Documents ceremonial details, group portraits, and meaningful exchanges during cultural events.',
      },
    ],
  },
  {
    name: 'Entertainment & Performances',
    description: 'Concerts, theatre, dance shows, and live performances with mood, movement, and atmosphere.',
    photos: [
      {
        image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',
        title: 'Concert lights',
        photographer: 'Tara Sim',
        role: 'Music Photographer',
        location: 'Orchard',
        specialty: 'Concerts and nightlife visuals',
        whatTheyDo: 'Captures stage presence, audience energy, and promotional stills for live music events.',
      },
      {
        image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80',
        title: 'Backstage moment',
        photographer: 'Jasper Neo',
        role: 'Performance Videographer',
        location: 'Bugis',
        specialty: 'Live performance films',
        whatTheyDo: 'Films live acts, rehearsals, and behind-the-scenes performance stories for artists and organisers.',
      },
      {
        image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80',
        title: 'Stage silhouette',
        photographer: 'Leah Kam',
        role: 'Stage Photographer',
        location: 'Marina Bay',
        specialty: 'Theatre and dance photography',
        whatTheyDo: 'Shoots movement-heavy performances with timing-focused frames and dramatic lighting control.',
      },
      {
        image: 'https://images.unsplash.com/photo-1507874457470-272b3c8d8ee2?auto=format&fit=crop&w=1200&q=80',
        title: 'DJ headline set',
        photographer: 'Rizal Hafiz',
        role: 'Event Photographer',
        location: 'Sentosa',
        specialty: 'Festival nightlife coverage',
        whatTheyDo: 'Documents club nights, artist sets, and music festivals with high-energy visual storytelling.',
      },
      {
        image: 'https://images.unsplash.com/photo-1499364615650-ec38552f4f34?auto=format&fit=crop&w=1200&q=80',
        title: 'Dancer motion',
        photographer: 'Bianca Khoo',
        role: 'Dance Photographer',
        location: 'Jurong East',
        specialty: 'Performance portraits and rehearsals',
        whatTheyDo: 'Photographs dancers and performers in both live performance and promo portrait settings.',
      },
      {
        image: 'https://images.unsplash.com/photo-1516280030429-27679b3dc9cf?auto=format&fit=crop&w=1200&q=80',
        title: 'Audience atmosphere',
        photographer: 'Glen Tan',
        role: 'Live Event Storyteller',
        location: 'Katong',
        specialty: 'Crowd and stage storytelling',
        whatTheyDo: 'Blends performer and crowd coverage into recap galleries and social content for event promoters.',
      },
    ],
  },
  {
    name: 'Sports & Action',
    description: 'Fast-moving sports coverage with timing, energy, and athlete-focused storytelling.',
    photos: [
      {
        image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=80',
        title: 'Match-winning moment',
        photographer: 'Adam Voon',
        role: 'Sports Photographer',
        location: 'Orchard',
        specialty: 'Team sports and live action',
        whatTheyDo: 'Captures fast-paced sports events, sideline emotion, and sponsor-friendly hero moments.',
      },
      {
        image: 'https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=1200&q=80',
        title: 'Cycling sprint',
        photographer: 'Nico Beh',
        role: 'Action Photographer',
        location: 'Raffles Place',
        specialty: 'Outdoor endurance events',
        whatTheyDo: 'Photographs marathons, triathlons, and cycling races with sharp action frames and finish-line coverage.',
      },
      {
        image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80',
        title: 'Training intensity',
        photographer: 'Tessa Loi',
        role: 'Fitness Photographer',
        location: 'Holland Village',
        specialty: 'Athlete branding and training',
        whatTheyDo: 'Shoots athlete branding, gym campaigns, and training-day content for sports personalities.',
      },
      {
        image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=80',
        title: 'Trackside energy',
        photographer: 'Harith Zain',
        role: 'Sports Videographer',
        location: 'One-North',
        specialty: 'Action recaps and highlight reels',
        whatTheyDo: 'Films highlight reels, race recaps, and sponsor edits for sporting events and teams.',
      },
      {
        image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
        title: 'Victory celebration',
        photographer: 'Celine Low',
        role: 'Event Photographer',
        location: 'Marina Bay',
        specialty: 'Competition storytelling',
        whatTheyDo: 'Documents podium moments, team celebrations, and sponsor activations around competitions.',
      },
      {
        image: 'https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1200&q=80',
        title: 'Runner portrait',
        photographer: 'Joel Pang',
        role: 'Athlete Portrait Photographer',
        location: 'Jurong East',
        specialty: 'Editorial sports portraits',
        whatTheyDo: 'Creates personal branding portraits for athletes, coaches, and active lifestyle campaigns.',
      },
    ],
  },
  {
    name: 'Automotive & Motorsport',
    description: 'Car culture, motorsport events, showcases, and speed-driven visual storytelling.',
    photos: [
      {
        image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
        title: 'Trackside supercar',
        photographer: 'Ryan Ee',
        role: 'Automotive Photographer',
        location: 'Sepang',
        specialty: 'Cars, launches, and motorsport',
        whatTheyDo: 'Photographs supercars, motorsport weekends, and premium automotive campaigns.',
      },
      {
        image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80',
        title: 'Night meet detail',
        photographer: 'Nicole Chua',
        role: 'Car Culture Photographer',
        location: 'Orchard',
        specialty: 'Street automotive culture',
        whatTheyDo: 'Shoots owner features, meet-ups, and custom builds with mood-heavy cinematic edits.',
      },
      {
        image: 'https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=1200&q=80',
        title: 'Rolling shot',
        photographer: 'Ben Goh',
        role: 'Automotive Videographer',
        location: 'Genting',
        specialty: 'Rolling edits and promo films',
        whatTheyDo: 'Creates automotive reels, launch films, and movement-led content for dealers and enthusiasts.',
      },
      {
        image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80',
        title: 'Showroom launch',
        photographer: 'Farid Musa',
        role: 'Commercial Automotive Photographer',
        location: 'Bugis',
        specialty: 'Dealership and brand launches',
        whatTheyDo: 'Covers showroom openings, brand showcases, and event launches for automotive businesses.',
      },
      {
        image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80',
        title: 'Classic car portrait',
        photographer: 'Mika Tanaka',
        role: 'Automotive Portrait Photographer',
        location: 'Chinatown',
        specialty: 'Cars with owners and stories',
        whatTheyDo: 'Photographs vehicles alongside their owners for editorial features and brand storytelling.',
      },
      {
        image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
        title: 'Pit lane prep',
        photographer: 'Darren Kho',
        role: 'Motorsport Photographer',
        location: 'Sepang',
        specialty: 'Race-day behind the scenes',
        whatTheyDo: 'Documents pit crews, preparation, and race action for teams, sponsors, and media use.',
      },
    ],
  },
  {
    name: 'Portraits & Personal Branding',
    description: 'Professional portraits, founder stories, creator shoots, and polished personal branding visuals.',
    photos: [
      {
        image: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=1200&q=80',
        title: 'Founder portrait',
        photographer: 'Valerie Sim',
        role: 'Brand Portrait Photographer',
        location: 'Orchard',
        specialty: 'Founder and executive portraits',
        whatTheyDo: 'Creates portraits for founders, executives, and personal brands across websites and media kits.',
      },
      {
        image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80',
        title: 'Creative studio look',
        photographer: 'Ian Toh',
        role: 'Portrait Photographer',
        location: 'Bugis',
        specialty: 'Modern studio headshots',
        whatTheyDo: 'Shoots clean headshots, creative portraits, and content batches for freelancers and creators.',
      },
      {
        image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1200&q=80',
        title: 'Personal brand detail',
        photographer: 'Evelyn Mah',
        role: 'Brand Story Photographer',
        location: 'Jurong East',
        specialty: 'Lifestyle branding sessions',
        whatTheyDo: 'Blends portraiture and workplace storytelling for personal websites and social platforms.',
      },
      {
        image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1200&q=80',
        title: 'Speaker profile',
        photographer: 'Rahul Nair',
        role: 'Corporate Portrait Photographer',
        location: 'Marina South',
        specialty: 'Professional speaker branding',
        whatTheyDo: 'Photographs speakers, coaches, and consultants for launches, decks, and event profiles.',
      },
      {
        image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=80',
        title: 'Confident outdoor portrait',
        photographer: 'Mabel Teh',
        role: 'Lifestyle Portrait Photographer',
        location: 'Marina Bay',
        specialty: 'Relaxed outdoor brand shoots',
        whatTheyDo: 'Creates approachable personal branding sessions in cafes, streets, and natural locations.',
      },
      {
        image: 'https://images.unsplash.com/photo-1517365830460-955ce3ccd263?auto=format&fit=crop&w=1200&q=80',
        title: 'Creator content set',
        photographer: 'Carter Foo',
        role: 'Content Photographer',
        location: 'Holland Village',
        specialty: 'Creator and coach content days',
        whatTheyDo: 'Shoots content libraries, speaking portraits, and behind-the-scenes visuals for online brands.',
      },
    ],
  },
  {
    name: 'Travel & Lifestyle',
    description: 'Destination storytelling, boutique stays, experience-led shoots, and lived-in lifestyle visuals.',
    photos: [
      {
        image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
        title: 'Clifftop sunrise',
        photographer: 'Skye Fernandez',
        role: 'Travel Photographer',
        location: 'Bali',
        specialty: 'Destination and tourism visuals',
        whatTheyDo: 'Shoots hotels, destinations, and travel experiences with a clean editorial travel feel.',
      },
      {
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
        title: 'Coastal lifestyle',
        photographer: 'Arman Lee',
        role: 'Lifestyle Videographer',
        location: 'Sentosa',
        specialty: 'Travel reels and resort stories',
        whatTheyDo: 'Creates destination reels, resort walkthroughs, and experience-led lifestyle edits.',
      },
      {
        image: 'https://images.unsplash.com/photo-1493246318656-5bfd4cfb29b8?auto=format&fit=crop&w=1200&q=80',
        title: 'Mountain escape',
        photographer: 'Clara Beh',
        role: 'Travel Story Photographer',
        location: 'Cameron Highlands',
        specialty: 'Slow travel and editorial nature',
        whatTheyDo: 'Photographs slow travel, scenic destinations, and personal travel stories for brands and creators.',
      },
      {
        image: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80',
        title: 'Boutique stay interior',
        photographer: 'Jules Pereira',
        role: 'Hospitality Photographer',
        location: 'Chinatown',
        specialty: 'Hotels and boutique properties',
        whatTheyDo: 'Shoots hospitality spaces, local experiences, and branded lifestyle content for travel businesses.',
      },
      {
        image: 'https://images.unsplash.com/photo-1501554728187-ce583db33af7?auto=format&fit=crop&w=1200&q=80',
        title: 'On-the-road portrait',
        photographer: 'Nina Ong',
        role: 'Lifestyle Photographer',
        location: 'Orchard',
        specialty: 'Travel-inspired portrait sessions',
        whatTheyDo: 'Creates natural lifestyle shoots for creators, couples, and travel-focused brands.',
      },
      {
        image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
        title: 'Adventure stopover',
        photographer: 'Yusuf Karim',
        role: 'Adventure Videographer',
        location: 'Sabah',
        specialty: 'Outdoor storytelling and movement',
        whatTheyDo: 'Films adventure travel, outdoor activities, and brand experiences in scenic locations.',
      },
    ],
  },
]

export const eventShowcaseRows = rawEventShowcaseRows.map((row, rowIndex) => ({
  ...row,
  photos: row.photos.map((photo, photoIndex) => createCreatorDetails(photo, rowIndex, photoIndex)),
}))

export const services = [
  {
    title: 'Photography Coverage',
    description: 'Guided coverage for weddings, ROMs, private events, and personal sessions.',
  },
  {
    title: 'Creative Direction',
    description: 'Help with locations, light timing, outfit moodboards, and shot planning.',
  },
  {
    title: 'Fast Turnaround',
    description: 'Preview gallery delivery, polished edits, and simple communication on timelines.',
  },
]

export const packages = [
  {
    name: 'Essential',
    price: 'From S$480',
    highlight: 'Best for short sessions',
    features: ['Up to 3 hours coverage', '1 photographer', 'Online gallery', '50 edited images'],
  },
  {
    name: 'Classic',
    price: 'From S$1,080',
    highlight: 'Most booked package',
    features: [
      'Up to 6 hours coverage',
      '1 photographer + assistant',
      'Online gallery',
      '150 edited images',
    ],
  },
  {
    name: 'Premium',
    price: 'From S$1,980',
    highlight: 'For full-day storytelling',
    features: [
      'Up to 10 hours coverage',
      '2 photographers',
      'Priority previews',
      '250 edited images',
    ],
  },
]

export const testimonials = [
  {
    quote:
      'The whole booking process felt effortless. We answered a few questions, got the right package, and everything moved quickly from there.',
    name: 'Aina & Hafiz',
  },
  {
    quote:
      'What stood out was the calm direction and clean communication. We knew exactly what to expect before the event day.',
    name: 'Melissa Tan',
  },
  {
    quote:
      'The photos felt cinematic without losing the real emotion. The enquiry dashboard follow-up also made the process very smooth.',
    name: 'Raven Events',
  },
]

export const faqs = [
  {
    question: 'How does Smart Match work?',
    answer:
      'It asks about your event, budget, coverage hours, style, and contact details, then suggests the most suitable package before sending your enquiry.',
  },
  {
    question: 'Can I request something outside the listed packages?',
    answer:
      'Yes. The recommendation is a starting point. You can add a message in the form and request a custom quote.',
  },
  {
    question: 'Do I need to pay online to confirm?',
    answer:
      'No. This version of the website only collects enquiries. Payments are intentionally not included yet.',
  },
  {
    question: 'Will enquiries appear in the admin dashboard immediately?',
    answer:
      'Yes, as long as Supabase is connected and the table name matches booking_enquiries.',
  },
]

export const eventTypes = ['Wedding', 'ROM', 'Portrait', 'Event', 'Lifestyle']

export const styleOptions = [
  'Light and airy',
  'Candid storytelling',
  'Editorial and cinematic',
  'Classic and timeless',
  'Vibrant and energetic',
]

export const locationOptions = [
  'Orchard',
  'Tanjong Pagar',
  'Raffles Place',
  'Jurong East',
  'Marina Bay',
  'Other',
]

export const budgetOptions = [
  { label: 'Below S$500', value: 480 },
  { label: 'S$500 - S$1,200', value: 980 },
  { label: 'S$1,200 - S$2,000', value: 1680 },
  { label: 'Above S$2,000', value: 2400 },
]

export const hourOptions = [2, 3, 4, 6, 8, 10, 12]
