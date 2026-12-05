import {
  BLOG_CATEGORIES,
  type BlogCategory,
  type BlogPost,
  type BlogPostValidationIssue,
} from './types';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isIsoDateString(value: string): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function validatePost(post: BlogPost, index: number, allPosts: BlogPost[]): BlogPostValidationIssue[] {
  const issues: BlogPostValidationIssue[] = [];
  const slug = isNonEmptyString(post.slug) ? post.slug : undefined;
  const ctx = { slug };

  if (!isNonEmptyString(post.slug)) {
    issues.push({ ...ctx, field: 'slug', message: 'Slug is required.' });
  } else if (!SLUG_PATTERN.test(post.slug)) {
    issues.push({ ...ctx, field: 'slug', message: 'Slug must be lowercase kebab-case.' });
  }

  if (!isNonEmptyString(post.title)) issues.push({ ...ctx, field: 'title', message: 'Title is required.' });
  if (!isNonEmptyString(post.description)) issues.push({ ...ctx, field: 'description', message: 'Description is required.' });
  if (!isNonEmptyString(post.excerpt)) issues.push({ ...ctx, field: 'excerpt', message: 'Excerpt is required.' });
  if (!isNonEmptyString(post.authorName)) issues.push({ ...ctx, field: 'authorName', message: 'Author name is required.' });

  if (!isNonEmptyString(post.publishedAt)) {
    issues.push({ ...ctx, field: 'publishedAt', message: 'publishedAt is required.' });
  } else if (!isIsoDateString(post.publishedAt)) {
    issues.push({ ...ctx, field: 'publishedAt', message: 'publishedAt must be a valid YYYY-MM-DD date.' });
  }

  if (post.updatedAt !== undefined) {
    if (!isIsoDateString(post.updatedAt)) {
      issues.push({ ...ctx, field: 'updatedAt', message: 'updatedAt must be a valid YYYY-MM-DD date.' });
    } else if (isIsoDateString(post.publishedAt) && post.updatedAt < post.publishedAt) {
      issues.push({ ...ctx, field: 'updatedAt', message: 'updatedAt must not be before publishedAt.' });
    }
  }

  if (!BLOG_CATEGORIES.includes(post.category as BlogCategory)) {
    issues.push({ ...ctx, field: 'category', message: `Category must be one of: ${BLOG_CATEGORIES.join(', ')}.` });
  }

  if (post.language !== undefined && post.language !== 'en' && post.language !== 'ne') {
    issues.push({ ...ctx, field: 'language', message: 'Language must be "en" or "ne" when provided.' });
  }

  if (post.tags !== undefined) {
    if (!Array.isArray(post.tags) || post.tags.some((tag) => !isNonEmptyString(tag))) {
      issues.push({ ...ctx, field: 'tags', message: 'Tags must be an array of non-empty strings.' });
    }
  }

  if (post.coverImage !== undefined) {
    const cover = post.coverImage;
    if (!isNonEmptyString(cover.src)) issues.push({ ...ctx, field: 'coverImage.src', message: 'Cover image src is required.' });
    if (!isNonEmptyString(cover.alt)) issues.push({ ...ctx, field: 'coverImage.alt', message: 'Cover image alt text is required.' });
    if (!Number.isInteger(cover.width) || cover.width <= 0) issues.push({ ...ctx, field: 'coverImage.width', message: 'Cover image width must be a positive integer.' });
    if (!Number.isInteger(cover.height) || cover.height <= 0) issues.push({ ...ctx, field: 'coverImage.height', message: 'Cover image height must be a positive integer.' });
  }

  if (post.readingTimeMinutes !== undefined) {
    if (!Number.isInteger(post.readingTimeMinutes) || post.readingTimeMinutes <= 0) {
      issues.push({ ...ctx, field: 'readingTimeMinutes', message: 'readingTimeMinutes must be a positive integer.' });
    }
  }

  if (!Array.isArray(post.content) || post.content.length === 0) {
    issues.push({ ...ctx, field: 'content', message: 'Content must be a non-empty array.' });
  } else {
    post.content.forEach((block, blockIndex) => {
      if (!block || typeof block !== 'object' || !isNonEmptyString((block as { type?: unknown }).type as string)) {
        issues.push({ ...ctx, field: `content[${blockIndex}]`, message: 'Content block must have a valid type.' });
        return;
      }
      if (block.type === 'heading') {
        if (![2, 3, 4].includes(block.level)) issues.push({ ...ctx, field: `content[${blockIndex}].level`, message: 'Heading level must be 2, 3, or 4.' });
        if (!isNonEmptyString(block.text)) issues.push({ ...ctx, field: `content[${blockIndex}].text`, message: 'Heading text is required.' });
      }
      if (block.type === 'paragraph' || block.type === 'blockquote') {
        if (!isNonEmptyString(block.text)) issues.push({ ...ctx, field: `content[${blockIndex}].text`, message: 'Text is required.' });
      }
      if (block.type === 'unordered-list' || block.type === 'ordered-list') {
        if (!Array.isArray(block.items) || block.items.length === 0 || block.items.some((item) => !isNonEmptyString(item))) {
          issues.push({ ...ctx, field: `content[${blockIndex}].items`, message: 'List items must be a non-empty array of strings.' });
        }
      }
      if (block.type === 'image') {
        if (!isNonEmptyString(block.src)) issues.push({ ...ctx, field: `content[${blockIndex}].src`, message: 'Image src is required.' });
        if (!isNonEmptyString(block.alt)) issues.push({ ...ctx, field: `content[${blockIndex}].alt`, message: 'Image alt text is required.' });
      }
    });
  }

  if (post.relatedSlugs !== undefined) {
    if (!Array.isArray(post.relatedSlugs) || post.relatedSlugs.some((s) => !isNonEmptyString(s))) {
      issues.push({ ...ctx, field: 'relatedSlugs', message: 'relatedSlugs must be an array of non-empty strings.' });
    } else {
      for (const relatedSlug of post.relatedSlugs) {
        if (relatedSlug === post.slug) {
          issues.push({ ...ctx, field: 'relatedSlugs', message: 'Post cannot reference itself as related.' });
        }
        if (!allPosts.some((candidate) => candidate.slug === relatedSlug)) {
          issues.push({ ...ctx, field: 'relatedSlugs', message: `Related post not found: ${relatedSlug}.` });
        }
      }
    }
  }

  if (post.draft && post.noindex === false) {
    issues.push({ ...ctx, field: 'noindex', message: 'Draft posts must not be explicitly indexable.' });
  }

  return issues;
}

export function validateBlogPosts(posts: BlogPost[]): BlogPostValidationIssue[] {
  const issues: BlogPostValidationIssue[] = [];
  const seenSlugs = new Map<string, number>();

  posts.forEach((post, index) => {
    issues.push(...validatePost(post, index, posts));
    if (isNonEmptyString(post.slug)) {
      const previous = seenSlugs.get(post.slug);
      if (previous !== undefined) {
        issues.push({ slug: post.slug, field: 'slug', message: `Duplicate slug (also at index ${previous}).` });
      } else {
        seenSlugs.set(post.slug, index);
      }
    }
  });

  return issues;
}

export function assertValidBlogPosts(posts: BlogPost[]): void {
  const issues = validateBlogPosts(posts);
  if (issues.length > 0) {
    const detail = issues
      .map((issue) => `${issue.slug ?? '<unknown>'}.${issue.field}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid blog registry: ${detail}`);
  }
}

// Production registry: approved, non-fabricated articles only. Drafts are kept
// here but excluded from published lookups, sitemap generation, and indexing.
const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'nepali-new-year',
    title: 'Nepali New Year (Naya Barsha): Complete Guide to Baisakh 1',
    description:
      "A complete guide to the Nepali New Year (Naya Barsha) beginning with Baisakh 1 of the Bikram Sambat — why it begins in April, how the solar calendar works, and how Nepal celebrates.",
    excerpt:
      "Explore the Nepali New Year (Naya Barsha), the start of Bikram Sambat year 1 Baisakh — its meaning, why it falls in April, how it is calculated, and how it is celebrated.",
    publishedAt: '2026-12-05',
    authorName: 'Utsav Ghimire',
    category: 'festivals',
    language: 'en',
    tags: ['nepali-new-year', 'naya-barsha', 'bikram-sambat', 'nepali-festival'],
    readingTimeMinutes: 6,
    noindex: true,
    draft: true,
    featured: false,
    content: [
      { type: 'heading', level: 2, text: 'What the Nepali New Year (Naya Barsha) Means' },
      { type: 'paragraph', text: 'The Nepali New Year is the celebration of the start of a new year in the Bikram Sambat calendar. Each year it is observed on the first day of the month of Baisakh, and it is known by several names, including Naya Barsha, Nepali New Year, and the Vikram Samvat New Year. For people in Nepal and across the Nepali diaspora, it marks both the beginning of a new Bikram Sambat year and a broader cultural and religious new year that brings families and communities together.' },
      { type: 'paragraph', text: 'The day is observed through prayers, temple visits, family gatherings, festive meals, and local customs. Because the Bikram Sambat is a solar calendar, the Nepali New Year is a solar new year, but it also carries religious and cultural meaning for communities that follow the Hindu calendar tradition associated with the Bikram Sambat. The New Year is therefore both an astronomical marker and a cultural celebration.' },
      { type: 'paragraph', text: 'The way the New Year is observed varies from family to family and from region to region, and different communities describe the day in different ways. Some observances are tied to the religious calendar, while others are tied to the solar new year and the beginning of the agricultural cycle.' },
      { type: 'heading', level: 2, text: 'Why the New Year Begins on 1 Baisakh' },
      { type: 'paragraph', text: 'The Bikram Sambat is a solar calendar, so its new year begins with the first day of the month of Baisakh. In the solar calendar tradition used for the Bikram Sambat, the new year begins with the Sun’s entry into Aries (Mesha Sankranti). The first day of Baisakh is observed as the Nepali New Year.' },
      { type: 'paragraph', text: 'The new year therefore falls in mid-April rather than on 1 January, because the Bikram Sambat year begins with the solar cycle instead of the Gregorian year. The date of 1 Baisakh shifts slightly from year to year because the solar transit is not perfectly uniform, so the New Year can fall on 13 or 14 April in the Gregorian calendar.' },
      { type: 'paragraph', text: 'The solar basis means the New Year is not tied to a lunar tithi, which is why the date is based on the Sun transit rather than on the Moon. This is one reason the New Year can be dated precisely, while some lunar festivals shift from year to year.' },
      { type: 'paragraph', text: 'Because the date follows the solar transit, Baisakh 1 can fall on 13 or 14 April in the Gregorian calendar depending on the year.' },
      { type: 'heading', level: 2, text: 'The Bikram Sambat and Its Solar Calendar' },
      { type: 'paragraph', text: 'The Bikram Sambat, abbreviated BS, is also known as the Vikram Samvat. It is the civil calendar of Nepal and is described as a solar calendar whose months are anchored to the solar cycle. The BS year runs about 56 to 57 years ahead of the Gregorian calendar, and the new year begins in mid-April. The civil calendar is solar, which means that months are organized around the movement of the Sun rather than around the lunar month.' },
      { type: 'paragraph', text: 'In the Nepali system, months are not given fixed lengths like the months of the Gregorian calendar. Instead, each month begins at a solar transit known as Sankranti and generally ranges from about 29 to 32 days. A leap year, called Adhik Varsha, adds an extra day to the year. The result is a calendar that stays close to the solar seasons even though religious observances often depend on lunar positions.' },
      { type: 'paragraph', text: 'The historical background of the Bikram Sambat includes a traditional account that the era began in 57 BCE under Emperor Vikramaditya of Ujjain. Historians generally describe that attribution as traditional rather than conclusively documented, and it is presented here as tradition rather than established fact.' },
      { type: 'heading', level: 2, text: 'The Significance of Baisakh' },
      { type: 'paragraph', text: 'Baisakh is the first month of the Bikram Sambat year. The first day of Baisakh is observed as the Nepali New Year and is listed as a public holiday in Nepal (Ministry of Home Affairs holiday notice for 2083 BS). The month usually falls around mid-April and is associated with the start of the agricultural cycle in the region, making the New Year a meaningful point in both the natural and civic calendar.' },
      { type: 'paragraph', text: 'For many observers, the New Year is a time to mark the beginning of a new cycle, to reflect on the past year, and to begin the new year with prayers, blessings, and family observances. The significance of the day is understood through a mix of historical, religious, and cultural perspectives, and different communities describe it in different ways.' },
      { type: 'heading', level: 2, text: 'How the Nepali New Year Is Celebrated' },
      { type: 'heading', level: 3, text: 'National celebrations and traditions' },
      { type: 'unordered-list', items: [ 'Visit temples and local shrines to mark the start of the new year with prayers and puja.', 'Gather with family for festive meals and traditional observances.', 'Spend the day with relatives, friends, and the community, following local customs.', 'Plan religious observances around auspicious times announced for the day.', 'Share foods and traditions that are specific to families and regions.', ] },
      { type: 'heading', level: 3, text: 'Bisket Jatra and the New Year' },
      { type: 'paragraph', text: 'The Bisket Jatra is a well known festival of Bhaktapur, Nepal, that is connected to the New Year period and includes a chariot procession. The Bisket Jatra is a regional tradition of Bhaktapur rather than a nationwide observance, and it is celebrated around the time of the Nepali New Year.' },
      { type: 'heading', level: 2, text: 'Using the Nepali Calendar in Everyday Life' },
      { type: 'paragraph', text: 'In Nepal, Bikram Sambat dates are used in government records, legal documents, banking, schools, and everyday civic life. Because the BS year begins in mid-April, a single Gregorian year can overlap two BS years, which is why conversion between BS and AD matters in daily life.' },
      { type: 'paragraph', text: 'MitiPatro provides the Aaja Ko Miti page for the current BS date and the BS to AD Date Converter for conversions within the verified range of 2000 to 2090 BS. The daily Panchang is computed for the Kathmandu region and provides tithi, nakshatra, yoga, karana, sunrise, and sunset details for a given date and place.' },
      { type: 'paragraph', text: 'For people who record events, schedule observances, or compare dates across calendars, the converter and the today page provide the practical tools for Nepali and Gregorian dates.' },
      { type: 'heading', level: 2, text: 'Find Today’s BS Date and Convert BS to AD' },
      { type: 'paragraph', text: 'To find today’s BS date, use MitiPatro’s Aaja Ko Miti page. To convert between Bikram Samvat and Gregorian dates, use the BS to AD Date Converter. Verified conversions include 1 Baisakh 2083 BS = 14 April 2026 AD, 1 Baisakh 2082 BS = 14 April 2025 AD, 1 Baisakh 2084 BS = 14 April 2027 AD, and 1 Baisakh 2085 BS = 13 April 2028 AD.' },
      { type: 'heading', level: 2, text: 'Sources and Further Context' },
      { type: 'paragraph', text: 'Background on the Bikram Sambat, its solar calendar basis, and the traditional accounts of its era is drawn from published calendar references and historical sources. The traditional attribution of the era to Emperor Vikramaditya is part of popular tradition and should not be presented as conclusively documented history. For official holiday or legal dates, consult official Government of Nepal publications.' },
      { type: 'unordered-list', items: [ 'Government of Nepal, Ministry of Home Affairs public holiday notice for 2083 BS (Nepal Rajpatra), as summarized by Pradhan & Associates (accessed for holiday-date confirmation).', 'Nepal Panchanga Nirnayak Bikas Samiti for official calendar and festival data.', 'MitiPatro’s own verified conversion anchor and BS↔AD conversion (1 Baisakh 2000 BS = 14 April 1943 AD; range 2000–2090 BS).' ] },
    ],
  },
  {
    slug: 'nepali-months',
    title: 'Nepali Months in English: Names, Meanings, and Calendar Alignment',
    description:
      'Explore the twelve Nepali months in English and Nepali: Bikram Sambat month names, meanings, seasonal alignment, and how they map to the Gregorian calendar.',
    excerpt:
      'A complete walkthrough of the twelve Nepali months in the Bikram Sambat — names in English and Devanagari, seasonal meaning, Gregorian alignment, and month lengths.',
    publishedAt: '2026-12-05',
    authorName: 'Utsav Ghimire',
    category: 'calendar',
    language: 'en',
    tags: ['nepali-months', 'bikram-sambat-months', 'calendar-months', 'nepali-calendar'],
    readingTimeMinutes: 8,
    noindex: true,
    draft: true,
    featured: false,
    content: [
      { type: 'heading', level: 2, text: 'What Are the Nepali Months?' },
      { type: 'paragraph', text: 'The Nepali calendar is widely known as the Bikram Sambat, also called the Vikram Samvat, and it is the civil calendar of Nepal. The Bikram Sambat year is divided into twelve months, and those twelve months are commonly referred to as the Nepali months. Each month begins at a solar transit known as Sankranti and is named from the traditional Hindu calendar vocabulary. The twelve months together make up the full year, beginning with the month of Baisakh and ending with the month of Chaitra.' },
      { type: 'paragraph', text: 'The Bikram Sambat is a solar calendar, so its months are based on the movement of the Sun rather than on lunar phases. That is why the Nepali New Year, which falls on 1 Baisakh, is celebrated in mid-April and why the new year is described as a solar new year. The months of the Bikram Sambat therefore follow the solar seasons, while many religious observances are tied to the Hindu lunar calendar.' },
      { type: 'paragraph', text: 'The twelve months are used not only for civil record keeping but also for naming festivals, rituals, and agricultural cycles. Understanding the Nepali months therefore connects the civil calendar with the cultural calendar of Nepal and of the Nepali diaspora.' },
      { type: 'heading', level: 2, text: 'All Twelve Nepali Months in English and Nepali' },
      { type: 'paragraph', text: 'The Bikram Sambat year begins with Baisakh and ends with Chaitra, so the year is commonly counted as twelve months that begin at 1 Baisakh and finish at 12 Chaitra. The month names below are given in English and in the Devanagari script used for Nepali, together with the season each month is associated with in the traditional calendar.' },
      { type: 'paragraph', text: 'The order of the year matters, because it begins at Baisakh and ends at Chaitra, so the move from the last month to the first marks the start of a new Bikram Sambat year.' },
      {
        type: 'ordered-list',
        items: [
          'Baisakh (वैशाख) — Basanta (Spring)',
          'Jestha (जेठ) — Grishma (Early Summer)',
          'Ashad (असार) — Grishma (Monsoon)',
          'Shrawan (साउन) — Barsha (Monsoon)',
          'Bhadra (भदौ) — Barsha (Late Monsoon)',
          'Ashwin (असोज) — Sharad (Autumn)',
          'Kartik (कार्तिक) — Sharad (Festive Autumn)',
          'Mangsir (मंसिर) — Hemanta (Pre-Winter)',
          'Poush (पुस) — Hemanta (Winter)',
          'Magh (माघ) — Shishir (Deep Winter)',
          'Falgun (फागुन) — Shishir (Late Winter)',
          'Chaitra (चैत) — Basanta (Spring)',
        ],
      },
      { type: 'paragraph', text: 'The names of the twelve months come from the traditional Hindu calendar used across Nepal and South Asia. The Bikram Sambat names are used for civil dates in Nepal, while classical Hindu month names are also used in religious and cultural contexts. This article focuses on the Nepali month names used for the Bikram Sambat calendar.' },
      { type: 'heading', level: 2, text: 'Approximate Alignment with the Gregorian Calendar' },
      { type: 'paragraph', text: 'Because the Bikram Sambat is a solar calendar, each of its months can be compared with a Gregorian span. The first month of the year, Baisakh, begins around mid-April, which is why the Nepali New Year is celebrated in April. The approximate Gregorian alignment of the twelve Nepali months is: Baisakh with April to May, Jestha with May to June, Ashad with June to July, Shrawan with July to August, Bhadra with August to September, Ashwin with September to October, Kartik with October to November, Mangsir with November to December, Poush with December to January, Magh with January to February, Falgun with February to March, and Chaitra with March to April. These alignments are approximate and may vary slightly from year to year because the solar transits are not evenly spaced.' },
      { type: 'paragraph', text: 'Because the Bikram Sambat year begins in mid-April, a single Gregorian year can overlap two Bikram Sambat years. For example, the early part of 2026 belongs to Bikram Sambat 2082, while April 2026 onward belongs to Bikram Sambat 2083. Readers who compare the two calendars should therefore check the full BS year as well as the month number.' },
      { type: 'paragraph', text: 'The first month of the year, Baisakh, is around 13 or 14 April in the Gregorian calendar, and the new year date can shift slightly from year to year because the solar transit is not perfectly uniform.' },
      { type: 'heading', level: 2, text: 'Month Names, Meanings, and Seasons' },
      { type: 'paragraph', text: 'The traditional seasons of the Nepali calendar group the twelve months into six seasons. The seasons are Basanta, Grishma, Barsha, Sharad, Hemanta, and Shishir, and each season covers one or two Nepali months. The season names are used in both English and Nepali within MitiPatro’s Bikram Sambat data.' },
      { type: 'heading', level: 3, text: 'Spring: Baisakh and Chaitra' },
      { type: 'paragraph', text: 'The year begins in Basanta, the spring season, with the month of Baisakh. Baisakh is also the month of the Nepali New Year, because the first day of Baisakh marks the start of the Bikram Sambat year. The month of Chaitra closes the year and also belongs to Basanta, since it ends near the time of the next new year.' },
      { type: 'heading', level: 3, text: 'Summer: Jestha and Ashad' },
      { type: 'paragraph', text: 'The months of Jestha and Ashad belong to Grishma, the season of summer. The month of Jestha follows Baisakh, and Ashad follows Jestha. These months fall in the early part of the solar year and are associated with the early summer season.' },
      { type: 'heading', level: 3, text: 'Monsoon: Shrawan and Bhadra' },
      { type: 'paragraph', text: 'The months of Shrawan and Bhadra belong to Barsha, the monsoon season. Shrawan begins the monsoon period and Bhadra continues it. The monsoon season is one of the main seasonal blocks in the Bikram Sambat year and is associated with the rainy period of the year.' },
      { type: 'heading', level: 3, text: 'Autumn: Ashwin and Kartik' },
      { type: 'paragraph', text: 'The months of Ashwin and Kartik belong to Sharad, the autumn season. This season includes the later part of the monsoon and the transition into cooler weather, and it is followed by the pre-winter season.' },
      { type: 'heading', level: 3, text: 'Pre-Winter and Winter: Mangsir, Poush, Magh, and Falgun' },
      { type: 'paragraph', text: 'The months of Mangsir, Poush, Magh, and Falgun belong to the pre-winter and winter seasons. Mangsir and Poush are in Hemanta, the pre-winter season, while Magh and Falgun are in Shishir, the deep-winter season. The winter months are followed by Chaitra and by the return to Basanta.' },
      { type: 'paragraph', text: 'The seasonal view of the year is therefore a useful way to understand how the Nepali months relate to one another and to the solar year.' },
      { type: 'heading', level: 2, text: 'Why Nepali Month Lengths Vary' },
      { type: 'paragraph', text: 'A common year in the Bikram Sambat has 365 days, and a leap year known as Adhik Varsha has 366 days. Unlike the Gregorian calendar, whose months have fixed lengths, the months of the Bikram Sambat are not fixed in advance. Instead, month lengths are recalculated for each year based on the solar transit.' },
      { type: 'paragraph', text: 'Because of this, individual months vary in length from about 29 to 32 days. The variation means that the same month number can have a different number of days in different years, and the end of a month can fall on a different Gregorian date from year to year. The variation in month length is a consequence of the solar calendar design, and it is why the Nepal Panchanga reports month lengths for each year rather than using a single fixed table.' },
      { type: 'heading', level: 2, text: 'Agricultural and Cultural Significance' },
      { type: 'paragraph', text: 'The boundaries between the twelve Nepali months have traditionally been used to mark the agricultural cycle and to schedule cultural observances. The start of the month of Baisakh, for example, coincides with the beginning of the agricultural year in many regional traditions. The significance of the months is therefore both practical and cultural, and it varies across communities.' },
      { type: 'paragraph', text: 'Several Nepali festivals and observances are associated with particular months, including the Nepali New Year in Baisakh and Tihar in the month of Kartik. The Dashain festival is associated with the months of Ashwin and Kartik.' },
      { type: 'paragraph', text: 'Where supported by traditional calendar practice, the month names and seasonal groupings are used to describe festivals, fasts, and agricultural observances. MitiPatro presents these as cultural and religious context rather than as universal rules, and readers should treat community-specific practices as traditions that may differ.' },
      { type: 'heading', level: 2, text: 'How to Identify the Current Nepali Month' },
      { type: 'paragraph', text: 'To identify the current Nepali month, a person can use the Bikram Sambat date for a given day and read the month number from it. The Aaja Ko Miti page on MitiPatro shows today’s BS date, and the BS to AD Date Converter maps between Bikram Sambat and Gregorian dates within the verified range of 2000 to 2090 BS.' },
      { type: 'paragraph', text: 'For example, 1 Mangsir 2083 BS corresponds to 17 November 2026 AD, and the final day of Mangsir 2083 falls on 15 December 2026 AD, so dates in early December 2026 belong to the month of Mangsir 2083 BS.' },
      { type: 'paragraph', text: 'The month can also be checked through the daily Panchang, which reports tithi, nakshatra, yoga, karana, sunrise, and sunset for a selected date and location. The current month can therefore be confirmed from both the civil BS date and the Panchang.' },
      { type: 'heading', level: 2, text: 'How to Explore the Months with MitiPatro' },
      { type: 'paragraph', text: 'MitiPatro provides several ways to explore the Nepali months. The Nepali Calendar Guide includes the full list of twelve months with their approximate Gregorian spans. The Nepali Calendar 2083 BS page shows a monthly calendar grid with BS dates and Gregorian equivalents. The Aaja Ko Miti page shows today’s BS date, and the BS to AD Date Converter handles conversions within the verified range.' },
      { type: 'paragraph', text: 'The monthly grid on the calendar page pairs each BS date with its Gregorian equivalent, which makes it useful for planning observances, record keeping, and cross-calendar comparisons.' },
      { type: 'paragraph', text: 'The Aaja Ko Miti page gives the current Bikram Sambat date for the visitor, and the date converter returns the Gregorian equivalent for any BS date within the supported range. These tools make it practical to follow the Nepali month from day to day or to convert historical and future dates.' },
      { type: 'heading', level: 2, text: 'Sources and Further Context' },
      { type: 'paragraph', text: 'Background on the Bikram Sambat, its solar calendar, and the twelve month names is drawn from MitiPatro’s own calendar data and verified conversion anchors, as well as published calendar references. The attribution of the era to Emperor Vikramaditya of Ujjain is part of traditional history and should not be presented as conclusively documented.' },
      { type: 'unordered-list', items: [ 'Government of Nepal, Ministry of Home Affairs (public holiday notices) and Nepal Panchanga Nirnayak Bikas Samiti for official calendar context.', 'MitiPatro calendar data (BS month names/season metadata) and verified conversion anchor: 1 Baisakh 2000 BS = 14 April 1943 AD.' ] },
    ],
  },
  {
    slug: 'bs-ad-conversion-guide',
    title: 'How to Convert Between Bikram Sambat and Gregorian Dates (BS ↔ AD)',
    description:
      'How to convert Bikram Sambat (BS) dates to Gregorian (AD) dates and back, with verified examples, day-level method, and common mistakes.',
    excerpt:
      'A complete guide to converting between Bikram Sambat (BS) and Gregorian (AD) dates, with verified examples and step-by-step methods.',
    publishedAt: '2026-12-05',
    authorName: 'Utsav Ghimire',
    category: 'guides',
    language: 'en',
    tags: ['bs-ad-conversion', 'bikram-sambat', 'date-converter', 'nepali-calendar'],
    readingTimeMinutes: 6,
    noindex: true,
    draft: true,
    featured: false,
    content: [
      { type: 'heading', level: 2, text: 'What BS and AD Mean' },
      { type: 'paragraph', text: 'The Bikram Sambat, abbreviated BS, and the Gregorian calendar, abbreviated AD, are two calendar systems that are used to track time. The Bikram Sambat is the civil calendar of Nepal and is also known as the Vikram Samvat. The Gregorian calendar is the calendar system widely used around the world, and its years are counted as Anno Domini, or AD.' },
      { type: 'paragraph', text: 'Both calendars divide time into years, months, and days, but they use different era origins and different month and leap-year rules. That is why a moment in time can have very different labels in the two systems.' },
      { type: 'paragraph', text: 'The difference between the two systems is therefore not only a matter of naming. It affects how historical events, festivals, and personal ages are recorded, and converting between BS and AD is needed whenever one system must be expressed in terms of the other.' },
      { type: 'heading', level: 2, text: 'Why the Two Calendar Systems Differ' },
      { type: 'paragraph', text: 'The Bikram Sambat is a solar calendar whose new year begins with the month of Baisakh, around mid-April. The Gregorian calendar begins its year in January. The Bikram Sambat era is traditionally said to have begun in 57 BCE under Emperor Vikramaditya of Ujjain, though that attribution is part of traditional history and should not be presented as conclusively documented.' },
      { type: 'paragraph', text: 'The Vikram Samvat has been used across parts of the Indian subcontinent, and Nepal uses Bikram Sambat as its official civil calendar. In Nepal, the BS year begins on 1 Baisakh (around mid-April), which coincides with Mesha Sankranti. The Gregorian year begins in January, so the same Gregorian year can overlap two different Bikram Sambat years.' },
      { type: 'heading', level: 2, text: 'Why a Fixed Year Subtraction Does Not Work' },
      { type: 'paragraph', text: 'A common shortcut is to subtract a fixed number of years between the Bikram Sambat and the Gregorian calendar. That shortcut does not produce exact dates. The reason is that the Bikram Sambat months are not fixed-length like the Gregorian months, and leap days are handled differently.' },
      { type: 'paragraph', text: 'Although the two calendars are close in time, the gap between a BS year and an AD year is not a single constant. The BS year runs about 365 or 366 days, and the AD year does as well, but the two systems align their new years differently, so the offset shifts over time. A day-level calculation is therefore required for accurate conversion.' },
      { type: 'paragraph', text: 'Because a BS year can be 365 or 366 days and an AD year can also be 365 or 366 days, the offset between the two calendars is not constant over time. The converter accounts for this by counting days from the verified anchor rather than by applying a fixed year difference.' },
      { type: 'heading', level: 2, text: 'How BS-to-AD Conversion Works' },
      { type: 'paragraph', text: 'MitiPatro’s BS to AD converter converts a Bikram Sambat date to the equivalent Gregorian date by counting days from the verified anchor: 1 Baisakh 2000 BS = 14 April 1943 AD. From that anchor, the converter walks forward or backward through the Bikram Sambat year and month lengths to return the equivalent AD date.' },
      { type: 'paragraph', text: 'The supported range for the MitiPatro converter is 2000 to 2090 BS, corresponding to Gregorian dates from 1943 through 2034 (the verified anchor is 1 Baisakh 2000 BS = 14 April 1943 AD). Dates outside that range are not converted by the project tools, and the same method should not be assumed beyond the verified range.' },
      { type: 'paragraph', text: 'Worked BS-to-AD examples, verified with the project converter: 1 Baisakh 2083 BS = 14 April 2026 AD; 1 Shrawan 2083 BS = 17 July 2026 AD; 1 Kartik 2083 BS = 18 October 2026 AD; 1 Mangsir 2083 BS = 17 November 2026 AD.' },
      { type: 'paragraph', text: 'These examples show that the conversion is day-level rather than year-level, and that the same BS month can map to very different Gregorian dates depending on the day.' },
      { type: 'paragraph', text: 'The converter returns the Gregorian date with its month name, day, and weekday, so a converted date can be used directly in schedules, records, and comparisons. For example, converting 1 Kartik 2083 BS returns 18 October 2026 AD, and converting 1 Mangsir 2083 BS returns 17 November 2026 AD.' },
      { type: 'heading', level: 2, text: 'How AD-to-BS Conversion Works' },
      { type: 'paragraph', text: 'The reverse conversion uses the same verified anchor and counts the days from 1 Baisakh 2000 BS to the target Gregorian date. Worked AD-to-BS examples: 14 April 2026 AD = 1 Baisakh 2083 BS; 17 November 2026 AD = 1 Mangsir 2083 BS; 14 April 2027 AD = 1 Baisakh 2084 BS; 13 April 2025 AD = 1 Baisakh 2082 BS.' },
      { type: 'paragraph', text: 'The anchor is the same in both directions: 1 Baisakh 2000 BS = 14 April 1943 AD.' },
      { type: 'paragraph', text: 'The reverse conversion also returns the full BS date, including the month name, day, and weekday. For example, the AD date 17 November 2026 converts to Mangsir 1, 2083 BS, and the AD date 14 April 2026 converts to Baisakh 1, 2083 BS. The same anchor is used in both directions, which keeps the two conversions consistent with each other.' },
      { type: 'heading', level: 2, text: 'Common Conversion Mistakes' },
      { type: 'unordered-list', items: [ 'Assuming that subtracting a fixed number of years between BS and AD always gives the correct date.', 'Ignoring the variable month lengths of the Bikram Sambat, which range from about 29 to 32 days.', 'Treating Bikram Sambat month numbers as if they were Gregorian month numbers.', 'Using dates outside the supported BS range of 2000 to 2090 BS.' ] },
      { type: 'paragraph', text: 'The most reliable way to avoid mistakes is to use a converter that is anchored to the same reference and to validate the resulting date. MitiPatro validates dates against the BS month lengths and returns an error for impossible dates, such as a day that does not exist in a given BS month.' },
      { type: 'paragraph', text: 'One subtle mistake is to ignore the day when converting, because the month and year may appear to match after a year subtraction while the day is wrong. Day-level conversion avoids this class of error.' },
      { type: 'heading', level: 2, text: 'How to Use MitiPatro’s BS to AD Converter' },
      { type: 'paragraph', text: 'MitiPatro provides the BS to AD Date Converter for conversions within the verified range of 2000 to 2090 BS. The converter toolset also includes the BS Date Difference Calculator and the BS Age Calculator, which build on the same conversion logic.' },
      { type: 'paragraph', text: 'To convert a single date, enter the BS date or the AD date and read the equivalent. To compare two BS dates or to calculate an age in BS, use the related converter tools.' },
      { type: 'paragraph', text: 'Converting between the two systems is useful whenever a Nepali date must be placed in the Gregorian calendar or vice versa. Personal ages, historical records, event schedules, and festival dates are commonly affected, and a day-level conversion gives a result that both calendars can agree on.' },
      { type: 'paragraph', text: 'The MitiPatro converter is the recommended path for Nepali date work because it is anchored to the same verified reference as the calendar data.' },
      { type: 'heading', level: 2, text: 'Sources and Further Context' },
      { type: 'paragraph', text: 'Background on the Bikram Sambat and the Gregorian calendar, and the verified anchor used for conversion, is drawn from MitiPatro’s own calendar data and conversion logic, as well as published calendar references. The attribution of the era to Emperor Vikramaditya of Ujjain is part of traditional history and should not be presented as conclusively documented.' },
      { type: 'unordered-list', items: [ 'MitiPatro BS↔AD converter (lib/bsConverter.ts) and verified anchor: 1 Baisakh 2000 BS = 14 April 1943 AD (range 2000–2090 BS).', 'Government of Nepal / Nepal Panchanga Nirnayak Bikas Samiti for official calendar context (consult official publications for legal/holiday dates).' ] },
    ],
  },
  {
    slug: 'dashain-festival-guide',
    title: 'Dashain Festival Guide: Dates, Rituals, and Significance',
    description:
      'A complete guide to the Dashain festival in Nepal: its significance, major days, rituals, and how its dates are determined.',
    excerpt:
      'Explore the meaning, major days, rituals, and timing of the Dashain festival in Nepal.',
    publishedAt: '2026-12-05',
    authorName: 'Utsav Ghimire',
    category: 'festivals',
    language: 'en',
    tags: ['dashain', 'dashain-festival', 'vijaya-dashami', 'ghatsthapana'],
    readingTimeMinutes: 10,
    noindex: true,
    draft: true,
    featured: false,
    content: [
      { type: 'heading', level: 2, text: 'What Dashain Is and What It Represents' },
      { type: 'paragraph', text: 'Dashain is the biggest Hindu festival celebrated in Nepal, and it is one of the most widely observed Nepali festivals. The festival is associated with the victory of good over evil, and it also marks the end of the monsoon and the beginning of the harvest season in the region. For many families, Dashain is both a religious observance and a time of family reunion, blessings, and renewal.' },
      { type: 'paragraph', text: 'The festival is observed by communities across Nepal and by Nepali families living in other countries. Although the scale and details of observances differ, the central themes of devotion, protection, and family remain consistent in traditional accounts of the festival.' },
      { type: 'paragraph', text: 'The meaning of Dashain is therefore both religious and cultural. It is celebrated as a festival of triumph, as a harvest celebration, and as a time for family and community life, and different people describe the festival in different ways depending on their own traditions and beliefs.' },
      { type: 'paragraph', text: 'Dashain is often described as the longest and most important festival in the Nepali calendar, and it is observed with public holidays and community gatherings in Nepal. The festival is also observed by Nepali communities abroad, where it serves as a connection to the religious and cultural heritage of Nepal.' },
      { type: 'heading', level: 2, text: 'Historical and Religious Significance' },
      { type: 'paragraph', text: 'Dashain is traditionally linked to the ancient Indian epic, the Ramayana, in which the victory of Lord Rama over the demon king Ravana is celebrated. The return of Rama to Ayodhya is described as the event that the festival commemorates, and the festival is understood by many as a celebration of righteousness overcoming evil. The significance of the festival is primarily religious and cultural, and it should be understood within Hindu tradition rather than as a single, precisely documented historical event.' },
      { type: 'paragraph', text: 'Because Dashain is a religious festival, its meaning is expressed through devotion, ritual, and community practice. The festival is not only a date on the Nepali calendar but a set of observances that families and communities carry out according to their own traditions, and different communities describe the same festival in different ways. The details of worship therefore vary, and the festival should be understood as a living religious tradition as much as a fixed historical commemoration.' },
      { type: 'paragraph', text: 'The victory of good over evil is the central narrative of Dashain in traditional accounts, and the festival also includes gratitude, remembrance, and the renewal of family and community bonds. These themes are expressed through fasting, prayer, feasting, and the giving of blessings, and they give Dashain its emotional and social importance within Nepal and the Nepali diaspora.' },
      { type: 'paragraph', text: 'The historical record of Dashain is not a single documented event, and the festival origins are understood through religious tradition, classical texts, and later devotional practice. The Ramayana connection is the most widely cited explanation, and it is treated here as a traditional and religious account. Readers who need the historical background should consult published religious and historical sources.' },
      { type: 'heading', level: 2, text: 'The Major Days of Dashain' },
      { type: 'paragraph', text: 'Dashain is commonly observed over fifteen days, beginning with Ghatasthapana and concluding on Kojagrat Purnima (the full moon). The main day of public celebration is Vijaya Dashami (Bijaya Dashami). Major observances include Ghatasthapana, Phulpati, Maha Ashtami, Maha Navami, Vijaya Dashami, and Kojagrat Purnima. The exact practices and emphasis can differ by community and region.' },
      { type: 'paragraph', text: 'The festival is best understood as a sequence of observances rather than a single day. Ghatasthapana marks the beginning, Vijaya Dashami is the main day for tika and blessings, and Kojagrat Purnima concludes the period. The days in between are associated with worship, family gatherings, and preparation, and the meaning of each day can vary by tradition.' },
      { type: 'paragraph', text: 'Official public holidays for Dashain may cover only part of the full festival period. For example, the Ministry of Home Affairs holiday notice for 2083 BS listed a seven-day Dashain holiday (Ashwin 31 to Kartik 6 BS, 17–23 October 2026, Phulpati to Dwadashi), while Ghatasthapana was listed separately on Ashwin 25 (11 October 2026). Festival observance and government holiday schedules are related but not identical.' },
      { type: 'heading', level: 3, text: 'Ghatsthapana and the Beginning of Dashain' },
      { type: 'paragraph', text: 'Ghatasthapana is the first day of Dashain and marks the beginning of the festival. Families sow jamara (barley sprouts) in a sacred vessel and begin the festival period. In Bikram Sambat 2083, Ghatasthapana fell on Ashwin 25 BS, which corresponds to 11 October 2026 AD (BS–AD mapping verified with MitiPatro’s converter; festival listing confirmed in the Ministry of Home Affairs 2083 BS public-holiday notice summary).' },
      { type: 'paragraph', text: 'The day of Ghatsthapana therefore varies from year to year, because the date is derived from the Hindu lunar calendar rather than from a fixed day of the Gregorian month. The changing date of Ghatsthapana is one reason that Dashain is described as a festival whose timing must be read from the calendar each year rather than being placed on a fixed date.' },
      { type: 'heading', level: 3, text: 'Phulpati, Maha Ashtami, and Maha Navami' },
      { type: 'paragraph', text: 'Phulpati is observed on the seventh day (Saptami) and is part of the Dashain sequence leading into the main days. Maha Ashtami (eighth day) and Maha Navami (ninth day) are observed as days of worship and devotion; specific rituals vary by community and region. These observances follow the lunar calendar, so their Gregorian dates change each year. Practices should be understood within the traditions that observe them and not presented as uniform across all communities.' },
      { type: 'paragraph', text: 'The worship on these days often includes fasting, recitation, prayer, and offerings, and the period around Maha Ashtami and Maha Navami is treated as a time of heightened devotion. The exact practices vary, and the festival should not be presented through a single community’s practice as a universal rule. Where a community observes Dashain in a particular way, that observance should be described as a tradition rather than as a universal practice.' },
      { type: 'heading', level: 3, text: 'Vijaya Dashami and Tika' },
      { type: 'paragraph', text: 'Vijaya Dashami (Bijaya Dashami) is the main day of Dashain. Families receive tika and jamara with blessings from elders. In Bikram Sambat 2083, Kartik 4 BS corresponds to 21 October 2026 AD (verified with MitiPatro’s converter), and this date falls within the official Dashain holiday period listed by the Ministry of Home Affairs (Ashwin 31–Kartik 6 BS). The tika saita (auspicious time) is published by Nepali panchanga/calendar authorities and may vary by source and location.' },
      { type: 'paragraph', text: 'The tika ceremony is followed by family visits and blessings, which can continue for several days after Vijaya Dashami. The exact timing and practice depend on family, community, and local tradition.' },
      { type: 'heading', level: 3, text: 'Kojagrat Purnima' },
      { type: 'paragraph', text: 'Kojagrat Purnima is the full-moon day that concludes the fifteen-day Dashain period. It is observed in different ways across communities; in many traditions it is associated with Goddess Lakshmi and staying awake in devotion. Because it follows the lunar calendar, its Gregorian date changes each year.' },
      { type: 'heading', level: 2, text: 'Family, Community, and Regional Traditions' },
      { type: 'paragraph', text: 'Dashain is observed through family and community practices. Families reunite, share festive meals, exchange greetings and blessings, and conduct puja together. In some traditions, animal sacrifices were part of the observances, while in contemporary practice many families use symbolic offerings or other alternatives, and the details vary by community and by personal practice. The festival also includes games and activities for children and family members, and regional variations in how Dashain is celebrated are documented across Nepal. One region or community should not be presented as representative of all celebrations.' },
      { type: 'paragraph', text: 'The family and community dimensions of Dashain are central to how the festival is experienced. The Tika ceremony, the festive meals, and the period of togetherness give Dashain a social as well as religious character, and these aspects are described differently in different parts of Nepal and among different Nepali communities.' },
      { type: 'paragraph', text: 'The harvest dimension of Dashain is also described in traditional accounts, where the festival is associated with the end of the monsoon and the beginning of the agricultural harvest. For farming communities, the period of Dashain can mark a season of rest and celebration, and the festival is observed alongside agricultural cycles in some regions. The agricultural meaning of the festival should be presented as traditional context rather than as a universal account.' },
      { type: 'paragraph', text: 'The regional spread of Dashain means that practices can differ widely from one part of Nepal to another, and the festival is not observed in exactly the same way everywhere. Descriptions of Dashain should therefore avoid presenting any single region’s practice as the national practice.' },
      { type: 'heading', level: 2, text: 'How Dashain Dates Are Determined' },
      { type: 'paragraph', text: 'Dashain follows the Nepali calendar, which is based on the Hindu lunar-solar calendar and observed through the Bikram Sambat. The festival is associated with the month of Ashwin, and the date of Ghatsthapana and of the other days of Dashain shifts from year to year because the lunar calendar does not repeat on a fixed Gregorian schedule. The panchang data for a given year provides the tithi, nakshatra, and other details used to determine the observances.' },
      { type: 'paragraph', text: 'For 2083 BS, the Ministry of Home Affairs public-holiday notice (as summarized by Pradhan & Associates) listed Ghatasthapana on Ashwin 25 (11 October 2026) and a Dashain holiday period from Ashwin 31 to Kartik 6 (17–23 October 2026, Phulpati to Dwadashi). The BS-to-AD mappings in this article were verified with MitiPatro’s converter. For ritual timing (saita) and authoritative panchanga decisions, consult Nepal Panchanga Nirnayak Bikas Samiti publications.' },
      { type: 'paragraph', text: 'The dates of Dashain observances are therefore not fixed in the Gregorian calendar. Because the festival follows a lunar-solar calendar, the same festival can fall in different Gregorian months from year to year, and the day-level difference between BS and AD must be considered when converting. The MitiPatro calendar tools and the BS to AD converter provide the day-level mapping used to place Dashain observances in the Gregorian calendar.' },
      { type: 'heading', level: 2, text: 'How to Find Dashain Dates Using MitiPatro' },
      { type: 'paragraph', text: 'MitiPatro provides several ways to explore Dashain and related observances. The Festivals page for a given Bikram Sambat year lists the observances associated with that year, the monthly calendar page shows the full month grid with Gregorian equivalents, the holidays page lists public holidays, and the Panchang page provides the daily astronomical and calendar data. The Nepali Calendar Guide explains the structure of the calendar.' },
      { type: 'paragraph', text: 'To find the Dashain period for a specific year, the festival listings for that year can be read alongside the monthly calendar and the conversion tools. The Aaja Ko Miti page shows today’s BS date, and the BS to AD Date Converter maps between Bikram Sambat and Gregorian dates within the verified range of 2000 to 2090 BS. These tools make it practical to place Dashain observances in both calendars.' },
      { type: 'heading', level: 2, text: 'The Meaning of the Dashain Period' },
      { type: 'paragraph', text: 'The Dashain period is a time of continuous observance for many families. Practices can include worship, fasting, family gatherings, and receiving blessings. Observance varies across communities and regions.' },
      { type: 'heading', level: 2, text: 'Dashain and the Harvest' },
      { type: 'paragraph', text: 'In some regions, Dashain also coincides with the post-monsoon harvest season. This agricultural connection is traditional context and may not be experienced the same way in every community.' },
      { type: 'heading', level: 2, text: 'Reading Dashain Within the Nepali Calendar' },
      { type: 'paragraph', text: 'The festival is placed within the Nepali calendar through the month of Ashwin and through the lunar-solar structure that the calendar uses. Because the date of the festival shifts from year to year, the festival is read through the calendar data for each year rather than through a single fixed date. The MitiPatro Panchang and conversion tools provide the day-level information used to read those dates accurately.' },
      { type: 'heading', level: 2, text: 'Sources and Further Context' },
      { type: 'paragraph', text: 'Background on Dashain, its religious significance, and the calendar context is drawn from published festival references and MitiPatro’s own calendar data, including verified conversion anchors. The historical and religious significance of the festival should be understood as traditional religious interpretation, and date-specific claims should be verified against official Nepal Panchanga Nirnayak Bikas Samiti and government notices.' },
      { type: 'unordered-list', items: [ 'Government of Nepal, Ministry of Home Affairs public holiday notice for 2083 BS (Nepal Rajpatra), as summarized by Pradhan & Associates.', 'Nepal Panchanga Nirnayak Bikas Samiti for panchanga/ritual timing decisions (consult official publications).', 'MitiPatro BS↔AD converter verification (e.g., 2083-06-25 BS = 2026-10-11 AD; 2083-07-04 BS = 2026-10-21 AD).' ] },
    ],
  },
  {
    slug: 'tihar-festival-guide',
    title: 'Tihar (Deepawali) Festival: Meaning, Five Days, and Traditions',
    description:
      'A complete guide to the Tihar festival: its meaning, five days, traditions, and how its dates are determined.',
    excerpt:
      'Explore the meaning, five days, and traditions of the Tihar festival, also known as Deepawali.',
    publishedAt: '2026-12-05',
    authorName: 'Utsav Ghimire',
    category: 'festivals',
    language: 'en',
    tags: ['tihar', 'deepawali', 'festival-of-lights', 'bhai-tika'],
    readingTimeMinutes: 6,
    noindex: true,
    draft: true,
    featured: false,
    content: [
      { type: 'heading', level: 2, text: 'What Tihar Is and What It Represents' },
      { type: 'paragraph', text: 'Tihar is a five-day Hindu festival observed in Nepal, also known as Deepawali or Yamapanchak. It is celebrated with rows of lamps (diyas), worship, food, and family observances, usually in the Nepali month of Kartik (October/November). Tihar is one of Nepal’s major festivals and is also observed by Nepali communities abroad.' },
      { type: 'paragraph', text: 'The festival is associated with light, prosperity, gratitude, and the bonds between humans, animals, and family. Traditions vary, but common themes include honoring crows, dogs, cows/oxen, Goddess Lakshmi, and the sibling bond on Bhai Tika.' },
      { type: 'paragraph', text: 'The festival is observed with a distinctive combination of worship, food, and family observances, and it is one of the most visible festivals in the Nepali calendar. Families light lamps, prepare sweets, and gather for prayers and celebrations, and the festival is observed with public enthusiasm across Nepal.' },
      { type: 'heading', level: 2, text: 'Cultural and Religious Significance' },
      { type: 'paragraph', text: 'Tihar is part of the broader Hindu festival cycle and is widely described as a festival of lights. Lakshmi Puja is associated with welcoming prosperity into a clean, well-lit home. Some traditions also observe Govardhan Puja (linked to Lord Krishna) and, in Newar communities, Mha Puja (self-purification). The meaning and practices vary by community and should be understood within their specific traditions.' },
      { type: 'paragraph', text: 'In Nepal, Tihar is widely celebrated and is a public-holiday period under the Ministry of Home Affairs holiday notice. It is related to Deepawali/Diwali traditions observed elsewhere, but Nepali Tihar has distinct local practices (including Kukur Tihar, Gai Tihar/Goru Puja in some traditions, Mha Puja in Newar communities, and Bhai Tika). Practices vary by region and community, so no single custom should be presented as universal.' },
      { type: 'paragraph', text: 'The cultural meaning of Tihar is connected to the idea of light as a symbol of hope, knowledge, and prosperity, and the festival is observed as a time of both religious devotion and family celebration. The festival is part of the Hindu calendar and is read through the lunar-solar framework that structures the Nepali calendar.' },
      { type: 'heading', level: 2, text: 'The Five Days of Tihar' },
      { type: 'paragraph', text: 'Tihar is commonly observed over five days. The sequence is often described as Kaag Tihar, Kukur Tihar, Gai Tihar/Laxmi Puja, Goru Puja/Govardhan Puja/Mha Puja (depending on community), and Bhai Tika. The days combine gratitude, worship, lights, and family celebration.' },
      { type: 'paragraph', text: 'The five-day sequence moves from offerings and animal veneration toward Lakshmi worship and finally to Bhai Tika, which centers on the bond between siblings. The exact names and rituals can differ across communities.' },
      { type: 'heading', level: 3, text: 'Kaag Tihar' },
      { type: 'paragraph', text: 'Kaag Tihar (Kag Tihar) is the first day of Tihar. In tradition, crows are regarded as messengers; families offer food to crows as a sign of respect. The practice is traditional and may be observed differently by different households.' },
      { type: 'heading', level: 3, text: 'Kukur Tihar' },
      { type: 'paragraph', text: 'Kukur Tihar is the second day of Tihar and honors dogs. Dogs are offered garlands, tika, and food in many households. The day is widely recognized in Nepal as a celebration of the relationship between humans and dogs.' },
      { type: 'heading', level: 3, text: 'Gai Tihar and Laxmi Puja' },
      { type: 'paragraph', text: 'The third day is observed as Gai Tihar and Laxmi Puja. Cows are honored in the morning in many traditions, and in the evening households light lamps and perform Lakshmi Puja, welcoming prosperity. The Ministry of Home Affairs 2083 BS holiday notice lists the Tihar holiday period as beginning on Laxmi Puja (Kartik 22 BS).' },
      { type: 'heading', level: 3, text: 'Govardhan Puja and Mha Puja' },
      { type: 'paragraph', text: 'The fourth day has different observances by community. Govardhan Puja is associated with Lord Krishna and Govardhan in Hindu tradition; Goru Puja (ox worship) is observed in some communities; and in Newar communities Mha Puja is performed as a ritual of self-purification and reverence for the self. These are related by timing but are not the same ritual.' },
      { type: 'heading', level: 3, text: 'Bhai Tika' },
      { type: 'paragraph', text: 'Bhai Tika is the fifth day of Tihar and celebrates the bond between siblings. Sisters apply a multi-colored tika (saptarangi tika in many traditions) and offer garlands and blessings; brothers give gifts in return. The custom is also known as Bhai Dooj in some regions outside Nepal, but the Nepali observance is commonly called Bhai Tika.' },
      { type: 'heading', level: 2, text: 'Regional and Community Variations' },
      { type: 'paragraph', text: 'The five days of Tihar and their associated practices are observed in different ways across Nepal and in different parts of India. Some communities emphasize the devotional aspects, while others emphasize the family and social observances. The festival is also celebrated by Nepali communities abroad, where it serves as a connection to the religious and cultural heritage of Nepal. Descriptions of Tihar should therefore avoid presenting any single practice as universal.' },
      { type: 'heading', level: 2, text: 'How Tihar Dates Are Determined' },
      { type: 'paragraph', text: 'Tihar is observed around the month of Kartik in the Nepali calendar, and its Gregorian dates shift each year because the festival follows lunar tithis. For 2083 BS, the Ministry of Home Affairs public-holiday notice (as summarized by Pradhan & Associates) listed the Tihar holiday from Kartik 22 to Kartik 26 (8–12 November 2026), from Laxmi Puja to the day after Bhai Tika. Kartik 25 BS corresponds to 11 November 2026 AD (verified with MitiPatro’s converter). For ritual timing and authoritative tithi decisions, consult Nepal Panchanga Nirnayak Bikas Samiti publications.' },
      { type: 'paragraph', text: 'The festival is placed within the Nepali calendar through the month of Kartik and through the lunar-solar framework that the calendar uses. Because the date of the festival shifts from year to year, the festival is read through the calendar data for each year rather than through a single fixed date. The MitiPatro Panchang and conversion tools provide the day-level information used to read those dates accurately.' },
      { type: 'heading', level: 2, text: 'How to Find Tihar Dates Using MitiPatro' },
      { type: 'paragraph', text: 'MitiPatro provides several ways to explore Tihar and related observances. The Festivals page for a given Bikram Sambat year lists the observances associated with that year, the monthly calendar page shows the full month grid with Gregorian equivalents, the holidays page lists public holidays, and the Panchang page provides the daily astronomical and calendar data. The Nepali Calendar Guide explains the structure of the calendar.' },
      { type: 'paragraph', text: 'To find the Tihar period for a specific year, the festival listings for that year can be read alongside the monthly calendar and the conversion tools. The Aaja Ko Miti page shows today’s BS date, and the BS to AD Date Converter maps between Bikram Sambat and Gregorian dates within the verified range of 2000 to 2090 BS. These tools make it practical to place Tihar observances in both calendars.' },
      { type: 'heading', level: 2, text: 'The Meaning of Tihar' },
      { type: 'paragraph', text: 'Tihar is described as a festival that celebrates light, prosperity, and family. The festival brings together worship, feasting, and the honoring of animals and loved ones. The practices of Tihar are carried out within Hindu traditions, and the festival is observed with both religious devotion and social celebration.' },
      { type: 'heading', level: 2, text: 'Tihar and the Festival of Lights' },
      { type: 'paragraph', text: 'Tihar is closely related to Deepawali, the festival of lights observed in other parts of India, and the two names refer to related observances. In Nepal, the festival is known as Tihar, and the lighting of lamps during the festival of lights is central to its character. The distinction between Tihar as observed in Nepal and Diwali traditions in other regions should be understood in terms of local practice while recognizing the shared theme of light overcoming darkness.' },
      { type: 'heading', level: 2, text: 'Sources and Further Context' },
      { type: 'paragraph', text: 'Background on Tihar, its cultural and religious significance, and the calendar context is drawn from published festival references and MitiPatro’s own calendar data, including verified conversion anchors. The traditions associated with Tihar should be understood within the Hindu devotional context, and date-specific claims should be verified against official Nepal Panchanga Nirnayak Bikas Samiti and government notices.' },
      { type: 'unordered-list', items: [ 'Government of Nepal, Ministry of Home Affairs public holiday notice for 2083 BS (Nepal Rajpatra), as summarized by Pradhan & Associates.', 'Nepal Panchanga Nirnayak Bikas Samiti for tithi/ritual timing decisions (consult official publications).', 'MitiPatro BS↔AD converter verification (e.g., 2083-07-25 BS = 2026-11-11 AD).' ] },
    ],
  },
];

assertValidBlogPosts(BLOG_POSTS);

export function getAllBlogPosts(posts: BlogPost[] = BLOG_POSTS): BlogPost[] {
  return posts.map((post) => structuredClone(post));
}

export function getPublishedBlogPosts(posts: BlogPost[] = BLOG_POSTS): BlogPost[] {
  return getAllBlogPosts(posts).filter((post) => !post.draft);
}

export function getBlogPostBySlug(slug: string, posts: BlogPost[] = BLOG_POSTS): BlogPost | undefined {
  return getPublishedBlogPosts(posts).find((post) => post.slug === slug);
}

export function getRelatedBlogPosts(slug: string, posts: BlogPost[] = BLOG_POSTS): BlogPost[] {
  const published = getPublishedBlogPosts(posts);
  const post = published.find((candidate) => candidate.slug === slug);
  if (!post?.relatedSlugs?.length) return [];
  return post.relatedSlugs
    .map((relatedSlug) => published.find((candidate) => candidate.slug === relatedSlug))
    .filter((candidate): candidate is BlogPost => Boolean(candidate));
}

export function getBlogCategories(posts: BlogPost[] = BLOG_POSTS): BlogCategory[] {
  const categories = new Set<BlogCategory>();
  for (const post of getPublishedBlogPosts(posts)) categories.add(post.category);
  return BLOG_CATEGORIES.filter((category) => categories.has(category));
}
