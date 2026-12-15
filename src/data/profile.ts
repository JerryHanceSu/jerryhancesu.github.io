/**
 * Public-facing content. Facts (degrees, venues, dates, awards) are transcribed
 * from cv/cv.pdf and cv/cv.tex; the positioning copy is editorial.
 *
 * In `about`, wrap a phrase in **double asterisks** to emphasize it.
 */
export const profile = {
  name: 'Jerry Hance Su',
  field: 'AI for Science',
  title: 'Full-stack materials chemist',
  affiliation: 'Ph.D. candidate, Stanford University',
  /** The name as it appears in author lists, highlighted there. */
  authorName: 'Hance Su',
  email: 'hancesu@stanford.edu',
  cv: '/jerry-hance-su-cv.pdf',
  scholar: 'https://scholar.google.com/citations?user=8VEgViYAAAAJ&hl=en',
  linkedin: 'https://www.linkedin.com/in/hance-su-57554b190',
  x: 'https://x.com/INeedGPUPlease',
  description:
    'Jerry Hance Su is a Ph.D. candidate at Stanford University working on AI for science: ab initio methods, experimental data and rigorous evaluation for materials chemistry.',
  about: [
    'I mainly design battery electrolytes across the full stack, from experiments and simulation to data-driven models. My work spans lithium-metal, lithium–sulfur and aqueous zinc batteries, and now sodium and redox-active systems.',
    'I’m also interested in improving foundation models for scientific research, toward AI that makes discoveries across materials chemistry. I think two things will get us there: **accurate, scalable ab initio methods** and **experimental data at scale, rigorously evaluated**.',
  ],
  advisors: [
    { name: 'Yi Cui', href: 'https://cui.stanford.edu/' },
    { name: 'Xueli Zheng', href: 'https://profiles.stanford.edu/165287' },
  ],
  /** Named as having also given advice, in alphabetical order of last name. */
  mentors: [
    { name: 'Zhenan Bao', href: 'https://baogroup.stanford.edu/' },
    { name: 'Jian Qin', href: 'https://web.stanford.edu/~jianq/' },
  ],
}

export type Person = { name: string; href: string }

/** An animated illustration of each first-author paper's key idea. */
export type PaperVisualName = 'moieties' | 'databank' | 'solvation'

export type Publication = {
  id: string
  title: string
  venue: string
  year: number
  /** Publication status or volume and pages. */
  detail?: string
  /** All authors in published order. */
  authors: string[]
  /** Authors who contributed equally; each is marked with an asterisk. */
  equalContribution?: string[]
  /** One plain-language sentence, shown for featured papers. */
  summary?: string
  award?: string
  href?: string
  /** A PDF served from public/papers/. Only first-author papers get one. */
  pdf?: string
  visual?: PaperVisualName
}

export const firstAuthorPublications: Publication[] = [
  {
    id: 'hierarchical-moieties',
    visual: 'moieties',
    title:
      'Hierarchical Moiety Insights Drive Rational Design of High-Efficiency Lithium-Metal Electrolyte Formulations',
    // The ChemRxiv v3 list with Hance Su moved to first, as in the final paper.
    authors: [
      'Hance Su',
      'Luca Mondonico',
      'Jacob Florian',
      'Il Rok Choi',
      'Hao Lyu',
      'Zhenan Bao',
      'Yi Cui',
    ],
    equalContribution: ['Hance Su', 'Luca Mondonico'],
    venue: 'Nature Energy',
    year: 2026,
    detail: 'In press',
    summary:
      'A deep-learning model that reads an electrolyte formulation at the level of its chemical moieties, used to screen new formulations that were then validated experimentally.',
    href: 'https://doi.org/10.26434/chemrxiv-2025-c0ttj',
  },
  {
    id: 'open-electrolyte-databank',
    visual: 'databank',
    title:
      'Open Electrolyte Databank: Unlocking Molecular-Mixture Intelligence for Battery Electrolyte Discovery through a Standardized, Multimodal Foundation',
    authors: ['Hance Su', 'Luca Mondonico', 'Yiyang Shen'],
    venue: 'ICML Workshop on AI for Science',
    year: 2026,
    summary:
      'An open, standardized, multimodal dataset of battery electrolytes, built as a foundation for machine learning on molecular mixtures.',
    award: 'Best Dataset Paper Award',
    href: 'https://openreview.net/forum?id=i6YddJQgER',
    pdf: '/papers/su-2026-open-electrolyte-databank.pdf',
  },
  {
    id: 'high-entropy-solvation',
    visual: 'solvation',
    title:
      'High-Entropy Second Solvation Shell by Anion Diversity for Aqueous Zinc-Ion Electrolytes',
    authors: [
      'Hance Su',
      'Elizabeth Hinks',
      'Yuxuan Chen',
      'Sang Cheol Kim',
      'Yuqi Li',
      'Xiwen Chi',
      'Pu Zhang',
      'Jing Wang',
      'Il Rok Choi',
      'Haiyan Mao',
      'Isabella Huang',
      'Xueer Xu',
      'Zhouyi Chen',
      'Jian Qin',
      'Yi Cui',
    ],
    equalContribution: ['Hance Su', 'Elizabeth Hinks'],
    venue: 'ACS Energy Letters',
    year: 2026,
    detail: '11, 3265–3273',
    summary:
      'An electrolyte design for aqueous zinc batteries that mixes several zinc salts to raise the entropy of the second solvation shell, suppressing hydrogen evolution and extending cycle life up to fourfold.',
    href: 'https://doi.org/10.1021/acsenergylett.5c04154',
    pdf: '/papers/su-2026-high-entropy-second-solvation-shell.pdf',
  },
]

/** Newest first. Author lists are from Crossref (arXiv for preprints). */
export const contributingPublications: Publication[] = [
  {
    id: 'dream-folding-bench',
    title: 'Dream-Folding-Bench: Can Coding Agents Fold Proteins on Their Own?',
    authors: [
      'Tong Zheng',
      'Yanshuo Chen',
      'Xidong Wu',
      'Zheng Zhang',
      'Ruoqiao Wei',
      'Meiqi Guo',
      'Huiwen Bao',
      'Rui Liu',
      'Yisi Liu',
      'Hance Su',
      'Kelin Yu',
      'Mingtian Tan',
      'Tianxin Wei',
      'Guannan Qu',
      'Xinwu Cheng',
      'Heng Huang',
    ],
    venue: 'arXiv preprint',
    year: 2026,
    detail: '2612.05675',
    href: 'https://arxiv.org/abs/2612.05675',
  },
  {
    id: 'waste-liquid-upcycling',
    title:
      'Upcycling nanoscale fragments in industrial waste liquids for aqueous battery electrolytes',
    authors: [
      'Xiwen Chi',
      'Yuqi Li',
      'Qi Zheng',
      'Pu Zhang',
      'Haiyan Mao',
      'Junyan Li',
      'Ge Zhang',
      'Jing Wang',
      'Zhouyi Chen',
      'Hance Su',
      'Ajay Ravi',
      'Angela Cai',
      'Zaichun Liu',
      'Yuxuan Chen',
      'Guangxia Feng',
      'Yecun Wu',
      'Jinlei Li',
      'Xun Guan',
      'Xueli Zheng',
      'Qiusu Miao',
      'Chenwei Liu',
      'Yi Cui',
    ],
    venue: 'Nature Chemical Engineering',
    year: 2026,
    detail: '3, 460–469',
    href: 'https://doi.org/10.1038/s44286-026-00424-w',
  },
  {
    id: 'suspension-electrolyte',
    title:
      'Suspension Electrolyte for Protecting Aqueous Zinc Batteries From Calendar Aging',
    authors: [
      'Jing Wang',
      'Xun Guan',
      'Hance Su',
      'Junyan Li',
      'Pu Zhang',
      'Xiwen Chi',
      'Yuqi Li',
      'Yuxuan Chen',
      'Zhouyi Chen',
      'Sathya Narayanan Jagadeesan',
      'Ajay Ravi',
      'Haiyan Mao',
      'Mun Sek Kim',
      'Xueli Zheng',
      'Yi Cui',
    ],
    venue: 'Advanced Energy Materials',
    year: 2026,
    detail: '16, e71183',
    href: 'https://doi.org/10.1002/aenm.71183',
  },
  {
    id: 'electrocatalytic-microdevices',
    title:
      'Electrocatalytic microdevices based on transition metal dichalcogenides for hydrogen evolution',
    authors: ['Chun Sun', 'Longlu Wang', 'Yuxing Liu', 'Hance Su', 'Peng Cui'],
    venue: 'Journal of Materials Chemistry A',
    year: 2025,
    detail: '13, 3991–4011',
    href: 'https://doi.org/10.1039/d4ta07238c',
  },
  {
    id: 'solvation-property',
    title:
      'Solvation-property relationship of lithium-sulphur battery electrolytes',
    authors: [
      'Sang Cheol Kim',
      'Xin Gao',
      'Sheng-Lun Liao',
      'Hance Su',
      'Yuelang Chen',
      'Wenbo Zhang',
      'Louisa C. Greenburg',
      'Jou-An Pan',
      'Xueli Zheng',
      'Yusheng Ye',
      'Mun Sek Kim',
      'Philaphon Sayavong',
      'Aaron Brest',
      'Jian Qin',
      'Zhenan Bao',
      'Yi Cui',
    ],
    venue: 'Nature Communications',
    year: 2024,
    detail: '15, 1268',
    href: 'https://doi.org/10.1038/s41467-023-44527-x',
  },
  {
    id: 'polyether-electrolyte',
    title:
      'Polyether-based polyurethane electrolyte for lithium metal battery: a perspective',
    authors: [
      'Peng Cui',
      'Yifan Li',
      'YuXing Liu',
      'Siqi Wang',
      'Xingyu Tang',
      'Yihong Ye',
      'Hance Su',
      'Chun Sun',
    ],
    venue: 'RSC Advances',
    year: 2024,
    detail: '14, 36152–36160',
    href: 'https://doi.org/10.1039/d4ra06863g',
  },
  {
    id: 'liquid-crystal-interphase',
    title:
      'In situ formation of liquid crystal interphase in electrolytes with soft templating effects for aqueous dual-electrode-free batteries',
    authors: [
      'Yuqi Li',
      'Xueli Zheng',
      'Evan Z. Carlson',
      'Xin Xiao',
      'Xiwen Chi',
      'Yi Cui',
      'Louisa C. Greenburg',
      'Ge Zhang',
      'Elizabeth Zhang',
      'Chenwei Liu',
      'Yufei Yang',
      'Mun Sek Kim',
      'Guangxia Feng',
      'Pu Zhang',
      'Hance Su',
      'Xun Guan',
      'Jiawei Zhou',
      'Yecun Wu',
      'Zhichen Xue',
      'Weiyu Li',
      'Michal Bajdich',
      'Yi Cui',
    ],
    venue: 'Nature Energy',
    year: 2024,
    detail: '9, 1350–1359',
    href: 'https://doi.org/10.1038/s41560-024-01638-z',
  },
  {
    id: 'lithium-extraction',
    title:
      'Spontaneous lithium extraction and enrichment from brine with net energy output driven by counter-ion gradients',
    authors: [
      'Ge Zhang',
      'Yuqi Li',
      'Xun Guan',
      'Guoliang Hu',
      'Hance Su',
      'Xueer Xu',
      'Guangxia Feng',
      'Sanzeeda Baig Shuchi',
      'Sang Cheol Kim',
      'Jiawei Zhou',
      'Rong Xu',
      'Xin Xiao',
      'Allen Wu',
      'Yi Cui',
    ],
    venue: 'Nature Water',
    year: 2024,
    detail: '2, 1091–1101',
    href: 'https://doi.org/10.1038/s44221-024-00326-2',
  },
  {
    id: 'lithium-sulfur',
    title:
      'Electrolytes with moderate lithium polysulfide solubility for high-performance long-calendar-life lithium–sulfur batteries',
    authors: [
      'Xin Gao',
      'Zhiao Yu',
      'Jingyang Wang',
      'Xueli Zheng',
      'Yusheng Ye',
      'Huaxin Gong',
      'Xin Xiao',
      'Yufei Yang',
      'Yuelang Chen',
      'Sharon E. Bone',
      'Louisa C. Greenburg',
      'Pu Zhang',
      'Hance Su',
      'Jordan Affeld',
      'Zhenan Bao',
      'Yi Cui',
    ],
    venue: 'Proceedings of the National Academy of Sciences',
    year: 2023,
    detail: '120(31), e2301260120',
    href: 'https://doi.org/10.1073/pnas.2301260120',
  },
]

export const experience = [
  {
    organization: 'OpenAI',
    role: 'Research contract · Materials Science Specialist',
    period: 'Jul–Sep 2026',
  },
]

export const education = [
  {
    institution: 'Stanford University',
    degrees: [
      {
        name: 'Ph.D. candidate, Materials Science & Engineering',
        period: '2023–present',
      },
      {
        name: 'M.S., Materials Science & Engineering',
        period: '2023–2025',
      },
    ],
  },
  {
    institution: 'Carnegie Mellon University',
    degrees: [
      {
        name: 'B.S., Statistics & Machine Learning',
        period: '2020–2023',
      },
      {
        name: 'B.S. with Honors, Materials Science & Engineering',
        period: '2019–2023',
      },
    ],
  },
]
