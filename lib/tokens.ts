export type PronounSet = 'she/her'|'he/him'|'they/them'|'';

type PronounTokens = {
  they: string; them: string; their: string; theirs: string;
  is: string; has: string; does: string;
};

function pick(pronouns: PronounSet): PronounTokens {
  switch (pronouns) {
    case 'she/her': return { they:'she', them:'her', their:'her', theirs:'hers', is:'is', has:'has', does:'does' };
    case 'he/him':  return { they:'he',  them:'him', their:'his', theirs:'his', is:'is', has:'has', does:'does' };
    case 'they/them': return { they:'they', them:'them', their:'their', theirs:'theirs', is:'are', has:'have', does:'do' };
    default: return { they:'they', them:'them', their:'their', theirs:'theirs', is:'is', has:'has', does:'does' };
  }
}

export function applyTokens(template: string, params: {
  name?: string; topic?: string; year?: string; tutor?: string; subject?: string; lesson?: string;
  pronouns?: PronounSet;
}) {
  const p = pick(params.pronouns || '');
  const caps = (s:string) => s.charAt(0).toUpperCase() + s.slice(1);
  const map: Record<string,string> = {
    name: params.name || '',
    topic: params.topic || '',
    subject: params.subject || '',
    lesson: params.lesson || '',
    year: params.year || '',
    tutor: params.tutor || '',
    they: p.they,
    them: p.them,
    their: p.their,
    theirs: p.theirs,
    They: caps(p.they),
    Them: caps(p.them),
    Their: caps(p.their),
    Theirs: caps(p.theirs),
    THEY: p.they.toUpperCase(),
    THEM: p.them.toUpperCase(),
    THEIR: p.their.toUpperCase(),
    THEIRS: p.theirs.toUpperCase(),
    is_are: p.is,
    has_have: p.has,
    does_do: p.does,
    IS_ARE: p.is.toUpperCase(),
    HAS_HAVE: p.has.toUpperCase(),
    DOES_DO: p.does.toUpperCase(),
  };
  return template.replace(/\{([A-Za-z_]+)\}/g, (_, key) => (map[key] ?? ''));
}


export function applyBarePronouns(text: string, pronouns: PronounSet): string {
  if (!pronouns) return text;
  let out = text;

  const repl = (patterns: Array<[RegExp, string]>) => {
    for (const [rx, sub] of patterns) out = out.replace(rx, sub);
  };

  if (pronouns === 'she/her') {
    // Verb pairs first to keep grammar right
    repl([
      [/\bThey are\b/g, 'She is'],
      [/\bthey are\b/g, 'she is'],
      [/\bThey have\b/g, 'She has'],
      [/\bthey have\b/g, 'she has'],
      [/\bThey do\b/g, 'She does'],
      [/\bthey do\b/g, 'she does'],
    ]);
    // Then standalone pronouns (case-aware)
    repl([
      [/\bThey\b/g, 'She'],
      [/\bthey\b/g, 'she'],
      [/\bThem\b/g, 'Her'],
      [/\bthem\b/g, 'her'],
      [/\bTheir\b/g, 'Her'],
      [/\btheir\b/g, 'her'],
      [/\bTheirs\b/g, 'Hers'],
      [/\btheirs\b/g, 'hers'],
    ]);

    // After pronoun swap, fix common verb agreements for singular
    repl([
      [/\bShe find\b/g, 'She finds'],
      [/\bshe find\b/g, 'she finds'],
      [/\bShe need\b/g, 'She needs'],
      [/\bshe need\b/g, 'she needs'],
      [/\bShe struggle\b/g, 'She struggles'],
      [/\bshe struggle\b/g, 'she struggles'],
    ]);
  } else if (pronouns === 'he/him') {
    repl([
      [/\bThey are\b/g, 'He is'],
      [/\bthey are\b/g, 'he is'],
      [/\bThey have\b/g, 'He has'],
      [/\bthey have\b/g, 'he has'],
      [/\bThey do\b/g, 'He does'],
      [/\bthey do\b/g, 'he does'],
    ]);
    repl([
      [/\bThey\b/g, 'He'],
      [/\bthey\b/g, 'he'],
      [/\bThem\b/g, 'Him'],
      [/\bthem\b/g, 'him'],
      [/\bTheir\b/g, 'His'],
      [/\btheir\b/g, 'his'],
      [/\bTheirs\b/g, 'His'],
      [/\btheirs\b/g, 'his'],
    ]);
  }
  return out;
}

export function defaultClosing(campusName?:string) {
  return `

Kind regards,
${campusName || 'Success Tutoring Parramatta'}
If you have any queries, feel free to contact us on 0401 051 838.`;
}
