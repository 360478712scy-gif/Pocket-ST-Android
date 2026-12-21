// Hemini 1.1.3, mobile host adaptation. Signed app updates and native toolbar.
/* Hemini 预设设置面板 · Tideline（潮痕 v3）
 * 模块登记（对应 astra/UI_LANGUAGE.md §16 五个旋钮）：
 * · Hemini 设置  主角物 总控票据 + 挡位刻尺（侧边潮位尺导航、顶栏撕票孔、三挡控制权刻尺与采样刻度条）
 *                舞台图 无（192x192 离屏 canvas 无缝织纹纸底，soft-light 混合）
 *                主色线 黄铜 --brass
 *                节奏   安静克制（0.18s 变色、0.25s 位移，页签硬切，响应 prefers-reduced-motion）
 *                专属记号 控制权三挡标尺游标与五选一文风编号票行
 */
export function mountHemini(pocket) {
const SCRIPT_W = window;
const W = (() => {
  try {
    if (window.parent && window.parent !== window && window.parent.document) {
      return window.parent;
    }
  } catch { }
  return window;
})();
const D = W.document;
const HOST_ID = 'hemini-settings-host';
const QUICKBAR_HOST_ID = 'hemini-quickbar-host';
const SUMMARY_HOST_ID = 'hemini-summary-host';
const SUMMARY_EXT_KEY = 'hemini_memory_summary';
const MENU_ITEM_ID = 'hemini_ext_menu_item';
const BUTTON_NAME = 'Hemini 设置';
const RUNTIME_KEY = '__heminiPanelRuntime';
const PRESET_VER = '1.1.3';
const PANEL_VER = '1.9';
const UPDATE_REPO = '360478712scy-gif/Hemini';
const UPDATE_BRANCH = 'main';
const THEME_KEY = 'hemini-panel-theme-v3';
const QUICKBAR_FOLD_KEY = 'hemini-quickbar-fold-v1';
const BDSM_PREF_KEY = 'hemini-bdsm-pref-v1';
const SUMMARY_CFG_KEY = 'hemini-summary-cfg-v1';
const STATE_KEY = '__heminiSettingsPanelState';

// 脚本热重载或切回预设时，先清理上一代挂点、监听与打开中的面板，避免残留重复按钮
try {
  if (W[RUNTIME_KEY] && typeof W[RUNTIME_KEY].dispose === 'function') {
    W[RUNTIME_KEY].dispose('reload');
  }
} catch { }

const stateGuard = W[STATE_KEY] && typeof W[STATE_KEY] === 'object'
  ? W[STATE_KEY]
  : (W[STATE_KEY] = { open: false, closedAt: 0, version: PANEL_VER });
stateGuard.version = PANEL_VER;
stateGuard.closedByCleanup = false;
let activeTeardown = null;
let externalGuideLauncher = null;
let externalUpdater = null;
let externalProtocol = null;
let activePanelRefresh = null;
let activePanelToast = null;
function notifyPanelRefresh() { try { typeof activePanelRefresh === 'function' && activePanelRefresh(); } catch { } }
function notifyPanelToast(msg, isErr) {
  if (typeof activePanelToast === 'function') { try { activePanelToast(msg, !!isErr); return; } catch { } }
  try { W.toastr && (isErr ? W.toastr.error(msg, 'Hemini') : W.toastr.info(msg, 'Hemini')); } catch { }
}

const MANAGED_PROMPTS = [
  'craft_character_stance_speech',
  'hemini_word_count_2000',
  'hemini_agency_strict',
  'hemini_agency_semi',
  'hemini_agency_full',
  'hemini_echo_player',
  'hemini_pov_first',
  'hemini_pov_second',
  'hemini_pov_third',
  'hemini_pov_dual',
  'hemini_pace_very_slow',
  'hemini_pace_slow',
  'hemini_pace_normal',
  'hemini_pace_fast',
  'hemini_mind_end',
  'hemini_mind_inline',
  'hemini_mind_veil',
  'hemini_high_dialogue',
  'craft_anti_cliche_kinematics',
  'style_1_bright_shuangwen',
  'style_2_light_novel',
  'style_3_witty_slice',
  'style_4_ambiguous_tension',
  'style_5_punchy_webnovel',
  'hemini_r18_base',
  'hemini_r18_gear_1_slow',
  'hemini_r18_gear_2_conquest',
  'hemini_r18_gear_3_wild',
  'hemini_r18_bdsm',
  'addon_guided_options',
  'addon_scene_clock',
  'addon_mvu_force',
  'hemini_cot_full_mode',
  'addon_story_summary',
  'hemini_slate_cot',
  'hemini_dynamic_guard',
];

const CORE_SIGNATURE_IDS = [
  'hemini_agency_semi',
  'hemini_slate_cot',
  'style_1_bright_shuangwen',
];

const DEFAULT_PROMPTS = {
  craft_character_stance_speech: true,
  hemini_word_count_2000: true,
  hemini_agency_strict: false,
  hemini_agency_semi: true,
  hemini_agency_full: false,
  hemini_echo_player: true,
  hemini_pov_first: false,
  hemini_pov_second: false,
  hemini_pov_third: false,
  hemini_pov_dual: false,
  hemini_pace_very_slow: false,
  hemini_pace_slow: false,
  hemini_pace_normal: true,
  hemini_pace_fast: false,
  hemini_mind_end: false,
  hemini_mind_inline: false,
  hemini_mind_veil: false,
  hemini_high_dialogue: true,
  craft_anti_cliche_kinematics: true,
  style_1_bright_shuangwen: true,
  style_2_light_novel: false,
  style_3_witty_slice: false,
  style_4_ambiguous_tension: false,
  style_5_punchy_webnovel: false,
  hemini_r18_base: false,
  hemini_r18_gear_1_slow: false,
  hemini_r18_gear_2_conquest: false,
  hemini_r18_gear_3_wild: false,
  hemini_r18_bdsm: false,
  addon_guided_options: true,
  addon_scene_clock: true,
  addon_mvu_force: false,
  addon_story_summary: false,
  hemini_cot_full_mode: false,
  hemini_slate_cot: true,
  hemini_dynamic_guard: true,
};

const DEFAULT_PARAMS = {
  temperature: 1.0,
  top_p: 0.96,
  openai_max_tokens: 8192,
  reasoning_effort: 'auto',
  show_thoughts: false,
};
const EFFORT_KEYS = ['auto', 'min', 'low', 'medium', 'high', 'max'];
const normEffort = v => (EFFORT_KEYS.includes(String(v || '')) ? String(v) : DEFAULT_PARAMS.reasoning_effort);

const RX_COT_FOLD = '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e006';
const RX_COT_HIDE = '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e007';

const REGEX_DEFS = [
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e014',
    matchName: '正文美化',
    label: '正文美化',
    desc: '让 AI 楼层更好读：叙述退半步、对白回到满墨并带一点暖意，星号动作改成正体，场景分隔线换成小点细线。只改正文的顶层段落，不碰角色卡自带的面板。',
    defaultOn: true,
    group: 'main',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e016',
    matchName: '时间栏',
    label: '时间栏（日光表）',
    desc: '把正文开头的时间标签画成一条日光表：大号时刻、地点、日期天气，和一条标出此刻位置的二十四小时天色带。需同时开启上方的「时间栏」。',
    defaultOn: true,
    group: 'main',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e003',
    matchName: '引导行动选项面板',
    label: '引导行动选项面板',
    desc: '最新一楼的三条选项排成一行一条：序号、选项、右侧标出稳妥／博弈／大胆。点一下发送、填入或追加（面板右上角切换），也能按数字键 1～3。旧楼层只留一份收起的只读列表。',
    defaultOn: true,
    group: 'main',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e005',
    matchName: '流式思考防闪屏',
    label: '流式思考防闪屏',
    desc: '生成过程中，思维链还没写完时先显示标题栏，字下面一盏小灯闪着表示正在思考，不让半截思考闪出来。',
    defaultOn: true,
    group: 'main',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e004',
    matchName: '反代敏感词防误拦',
    label: '反代敏感词防误拦',
    desc: '仅在使用严苛第三方反代时按需开启，直连无需启用。',
    defaultOn: false,
    group: 'main',
  },
  {
    id: RX_COT_FOLD,
    matchName: '思维链折叠查看',
    label: '思维链折叠查看',
    desc: '正文顶部收成一行居中的「思维链」，点一下展开五栏记录；「黑箱」一栏默认涂黑，悬停或轻点才显示。',
    defaultOn: true,
    group: 'cot',
  },
  {
    id: RX_COT_HIDE,
    matchName: '隐藏思考标签（显示态）',
    label: '隐藏思考标签（显示态）',
    desc: '在正文显示时完全隐藏已闭合的思维链。',
    defaultOn: false,
    group: 'cot',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e013',
    matchName: '界面样式表',
    label: '界面样式表',
    desc: '时间栏、思维链、心声、独白和旧楼层选项共用的样式。关掉后这些组件会失去排版，一般保持开启。',
    defaultOn: true,
    group: 'adv',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e015',
    matchName: '思维链分栏',
    label: '思维链分栏',
    desc: '把思维链的【局势】【因果】【黑箱】【活人】【镜头】排成左右两栏。',
    defaultOn: true,
    group: 'adv',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e017',
    matchName: '独白分行',
    label: '独白分行',
    desc: '把文末独白里的「角色名：想法」排成人名一栏、心声一栏。',
    defaultOn: true,
    group: 'adv',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e009',
    matchName: '人物内心：文末独白',
    label: '人物内心 · 文末独白',
    desc: '正文结束后的 <mind_log> 显示成一段「独白」：人名在左，心声用楷体。',
    defaultOn: true,
    group: 'adv',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e010',
    matchName: '人物内心：文中直出',
    label: '人物内心 · 文中直出',
    desc: '正文里的 <mind> 显示成一条旁注：一道细竖线、「人名 · 心声」、楷体内容。',
    defaultOn: true,
    group: 'adv',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e011',
    matchName: '人物内心：文中遮盖',
    label: '人物内心 · 文中遮盖',
    desc: '正文里的 <mind_veil> 收成一行「人名 · 心声」，后面三颗小点轮流闪，点一下展开看内容。',
    defaultOn: true,
    group: 'adv',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e018',
    matchName: '历史楼层选项',
    label: '历史楼层选项（只读）',
    desc: '旧楼层的选项收成一行「当时的选项」，点开可看，不再每层都放一个可点的面板。',
    defaultOn: true,
    group: 'adv',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e019',
    matchName: '流式标签防闪屏',
    label: '流式标签防闪屏',
    desc: '生成过程中，时间栏、心声、选项的标签还没写完时先藏起来，写完再一次显示。',
    defaultOn: true,
    group: 'adv',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e001',
    matchName: '历史思考对AI隐藏',
    label: '历史思考对 AI 隐藏',
    desc: '过往楼层的思维链不再回传给模型，节省上下文。',
    defaultOn: true,
    group: 'adv',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e012',
    matchName: '历史内心对AI隐藏',
    label: '历史内心对 AI 隐藏',
    desc: '过往楼层未出口的心声不回传给模型，避免角色跨轮串知。',
    defaultOn: true,
    group: 'adv',
  },
  {
    id: '8c14a9f0-31b2-4e7a-9c11-01a5b7d2e002',
    matchName: '历史选项对AI隐藏',
    label: '历史选项对 AI 隐藏',
    desc: '旧楼层已生成的选项块不再回传给模型，节省上下文。',
    defaultOn: true,
    group: 'adv',
  },
];

// 七个设置分区共享一份标题和搜索提示，开关仍绑定正式版条目 ID。
const PANEL_TEXT = {"narrative":["故事","剧情与角色控制"],"style":["文风","文风与写作细节"],"intimate":["亲密","亲密描写与偏好"],"memory":["记忆","剧情档案与记忆"],"reader":["阅读","阅读与排版"],"engine":["生成","思考与生成参数"],"tools":["更多","卡片适配与工具"],"agency":["主角代笔","控制模型生成主角对白与动作的程度。"],"strict":["不代笔","只使用玩家写出的主角对白和动作。"],"semi":["轻度代笔","模型可补充主角的简短对白和动作，关键决定由玩家作出。"],"full":["完整代笔","模型可续写主角的对白与动作，推进后续情节。"],"pace":["故事节奏","单次回复中剧情推进的幅度与场景跨度。"],"verySlow":["极慢","细写当前动作和角色的即时反应。"],"slow":["慢速","在同一场景内推进一小段剧情。"],"normal":["标准","推进当前事件，停在需要玩家回应的节点。"],"fast":["快速","省略过渡过程，允许跨时段或切换场景。"],"echo":["开头复述","回复开头先把玩家输入的对白与动作写进正文。"],"dual":["双视角","在玩家与另一位重要角色之间切换镜头。双方只知道各自掌握的事，不改变叙事人称，共用正文篇幅。"],"pov":["叙事人称","正文中指代主角的人称与叙事视角。"],"follow":["随卡","沿用角色卡设定的人称，未指定时默认采用第二人称。"],"first":["我","使用第一人称，从主角的视角叙述。"],"second":["你","使用第二人称，直接描写主角的行动与感受。"],"third":["他／她","使用主角姓名或第三人称代词，视角限于主角所知。"],"schemes":["快捷组合","一键应用常用设置组合，应用后仍可单独调整各项设置并保存。"],"recommended":["均衡开局","轻度代笔 · 标准节奏 · 明快爽文 · 亲密关闭"],"hardcore":["自主扮演","不代笔 · 不复述 · 开启思维链"],"short":["直出正文","关闭五栏思维链，保留其余设置。"],"closePair":["缓慢升温","慢速节奏 · 细腻暧昧 · 开启思维链"],"words":["回复篇幅","只计算正文。默认约 2000 字，慢速时优先维持剧情节奏。"],"dialogue":["增加对白","增加直接对白，减少旁白转述。"],"natural":["减少套话","减少套话和重复句式，让对白更自然。"],"persona":["人物个性","区分角色的性格、动机与说话口吻。"],"style1":["明快爽文","节奏利落，多写轻松的日常互动与角色成长。"],"style2":["轻小说","对白轻快自然，适度突出角色性格与表现的反差。"],"style3":["松弛幽默","对白以日常调侃为主，穿插克制的冷幽默。"],"style4":["细腻暧昧","着重角色逐步靠近时的互动细节，保留情感暗示与叙事留白。"],"style5":["欢脱网文","多用短句，剧情推进快，反转密集。"],"intBase":["R18 底座","单独开启底座时，底栏显示 0。"],"intChoices":["亲密选项","底栏数字可切换整套设置，此处可逐项调整。点击底栏 0 关闭全部亲密选项。"],"intBdsm":["当前组合 · BDSM","仅调整当前组合。"],"intPref":["快捷 3 档包含 BDSM","影响下次使用底栏快捷 3 档。"],"manual":["剧情档案","整理旧消息、查看分卷纪要和编辑长期记录。"],"protocol":["消息整理","每轮请求发送前，过往对话记录与参考资料的处理方式。"],"modeFull":["满血","按话题选取资料，精简早期对话。"],"modeLite":["兼容","仅清理旧消息中的附加内容，可单独处理后台任务。"],"modeOff":["原生","沿用酒馆的消息处理方式。预设正则和归档设置仍生效。"],"clean":["省略旧内容","仅精简本轮发送请求中的消息副本，不修改原始对话记录。"],"isolate":["分离后台任务","总结或更新状态时，省略预设中的小说写作规则。"],"context":["动态角色资料","根据当前话题选取配套角色卡中的人物、地点和事件。"],"retrieval":["使用卡内检索结果","按角色卡提供的检索结果调整资料顺序。"],"prefix":["固定规则前置","将固定写作规则移至聊天记录之前，可能影响文风。"],"hooks":["卡片核对项","将配套角色卡中的核对要点加入五栏思维链。"],"world":["世界书后置","将本轮触发的世界书条目移至对话之后，常驻条目保持原位。"],"worldDelta":["世界书增量更新","将触发条目放在对话之后，新增或改动的条目排在同组末尾。每轮保留全部有效资料。可以单独开启。"],"stableCache":["稳定对话前缀","比较相邻两轮开头相同的消息数。开启分层对话时，沿用同一格式传递历史。能否命中缓存由服务商决定。"],"pluginSplit":["插件资料分流","将能核对来源的摘要和检索资料放在对话之后，按用途分开发送卡片资料。可能改变模型关注的重点。"],"deepWorld":["加深世界书扫描","普通关键词最多回看 6 楼。尊重单条深度、关闭扫描和更深的全局设置。可能触发更多条目。"],"keepState":["保留最近状态","总结时保留最近的状态栏、变量更新和当前候选的变量记录。出现新记录后，旧楼可正常归档。"],"depth":["亲密规则后置","将深度为 2 的预设规则移至最新发言之后。"],"structured":["指定回复格式","按配套角色卡的要求生成结构化回复，需模型服务支持。"],"reconnect":["断线后续写","适配器确认断线后尝试续写一次，可能另计费。手动停止时不触发。"],"receipt":["本轮诊断","查看本轮发送方式、接收情况和重试记录。"],"preview":["发送预览","在当前页面暂存最近一轮实际发出的文本供查阅，切换对话后立即清空。"],"prefixInfo":["开头重合度","按两轮消息开头相同的字节占比计算，与实际缓存命中率分开统计。"],"restore":["还原初始设置","将各项开关与回复参数恢复为初始值，保存后生效，不修改现有聊天记录。"],"options":["行动选项","在正文末尾生成三条可选的行动或对白。"],"clock":["时间栏","在正文前显示时刻、日期、地点与天气。"],"mind":["人物心声","是否单独列出角色的内心想法，以及显示位置与方式。"],"mindOff":["关闭","不单独列出角色心声。"],"mindEnd":["文末","将当轮的角色心声集中排列在正文末尾。"],"mindInline":["文中","将角色心声作为旁注穿插在正文中。"],"mindVeil":["点击展开","默认隐藏角色心声内容，点击后展开查看。"],"theme":["面板主题","跟随酒馆配色，或单独指定深色、浅色模式，切换后立即生效。"],"formatExtras":["更多排版","阅读界面的版面样式与显示细节。"],"rx014":["正文排版","区分对白与旁白的样式，动作描写使用正体字。"],"rx016":["时间栏样式","以日光表显示时间信息，需开启时间栏。"],"rx003":["选项面板","点击或按数字键 1 至 3 选择行动，可填入输入框、追加或直接发送。"],"rx005":["思维链整块显示","五栏思维链生成完整后再显示。"],"rx004":["反代文本兼容","发送前对部分词语插入不可见字符，可能影响分词和匹配。"],"rx002":["略去往期选项","后续对话不再发送旧回复中的行动选项。"],"rx006":["折叠五栏思考","每轮五栏思维链默认收起为标题栏，点击可展开。"],"rx013":["统一版面样式","统一时间栏、角色心声和思维链的排版。"],"rx015":["思维链分栏","将五栏思维链的标题与内容分列显示。"],"rx017":["文末心声分排","文末心声的角色名称与内容分开排列。"],"rx009":["文末心声楷体","文末的人物心声用楷体独立排版。"],"rx010":["文中心声旁注","穿插在文中的人物心声加侧边竖线，按旁注样式显示。"],"rx011":["点击展开心声","点击角色名称展开对应心声。"],"rx018":["隐藏旧选项","隐藏旧消息中的行动选项，保留最新一条。"],"rx019":["附加栏整块显示","时间栏、角色心声和行动选项各自生成完整后再显示。"],"rx001":["不回传旧思维链","后续对话不再发送旧回复中的五栏思维链。"],"rx012":["略去往期心声","后续对话不再发送旧回复中的角色心声。"],"slate":["五栏思维链","在生成正文前列出五项剧情推演要点。"],"slateShow":["思维链显示","选择折叠显示或完全隐藏已生成的五栏思维链。"],"native":["隐藏酒馆原生思考","隐藏酒馆的原生思考框，保留五栏思维链。"],"slateOnly":["关闭模型思考 · 全换思维链","将原生推理调至最低，开启五栏思维链。能否完全关闭由模型决定。"],"effort":["模型原生思考强度","选择任一档位可退出纯思维链模式。"],"startCue":["正文起笔引导","在请求末尾加上起始语，引导模型直接开始写正文。"],"temp":["行文变化","数值越低，行文越稳定。数值越高，表达变化越多。"],"topP":["用词范围","数值越低，模型越倾向于使用常见词。"],"limit":["最大输出量","推荐 8192。实际可用上限取决于模型和连接。"],"params":["高级参数","行文变化、用词范围与单次回复的最大输出量。"],"formatRepair":["正文格式修复","修复显示和选项。整理历史与总结时也会补齐能确认的缺尾标签。保留聊天原文，不会重新生成。"],"retry":["道歉自动重试","只收到模板短答时，PG Gemini 新发言和重新生成各最多重试两次。其他连接只在新发言时重试一次。每次都可能计费。"],"retryTime":["重试等待","首字等待上限为 12 秒。PG 直出无数据时等 20 秒，已有数据时等 40 秒。工具正文两次重试共用 120 秒。"],"mvu":["状态栏、插图与 MVU 同步","按角色卡已有规则提醒模型更新状态栏、插图和变量。没有变化的数值保持原样。"],"brief":["仅生成摘要","开启后暂停续写，只生成阶段剧情摘要。关闭后恢复正文。"],"guide":["使用引导","查看各页功能和常用操作。"],"rx007":["隐藏五栏思考","界面中不显示五栏思维链，后台剧情推演照常进行。"],"cleanupOff":["关闭清理","沿用酒馆原有处理方式，不再额外精简旧消息。"],"cleanupLight":["轻度清理","省略早期回复中的思考记录和行动选项。"],"cleanupStandard":["标准清理","省略旧思考、角色心声和选项，时间栏只保留最近一条。"],"cleanupDeep":["深度清理","在标准清理基础上省略旧摘要和注释。"],"finder":["搜索视角、记忆、字数","没有匹配的设置。"],"protocolReset":["重置处理开关","恢复消息整理、记忆和进阶开关的默认值，不修改剧情档案。"],"historyOptions":["附加内容排版","时间栏、行动选项与角色心声需先开启生成。"],"inspectTokens":["用量估算","用量按本轮文本估算，实际费用以服务商账单为准。"],"preferences":["还原初始设置","将各项开关与回复参数恢复为初始值，保存后生效，不修改现有聊天记录。"],"noUsage":["用量估算","未收到服务商用量回执，仅显示本地估算。"],"toolBody":["工具正文","使用工具调用接收回复。"],"toolSession":["分层对话","将开场、历史对话和本轮消息分开传递。"],"toolHistory":["对话配对（实验）","把上一条回复和接着发的玩家消息配成一条工具记录。"],"toolForms":["识别开场表单","发送时精简开场表单，保留原页面和提交内容。"],"toolContext":["单独传递世界书","将紧跟玩家发言的世界书单独传递。"],"forwardEffort":["传递手选思考强度","向模型传递手动选择的推理强度。"],"updates":["版本与更新","检查更新，设置后台自动更新。"],"auto":["自动归档","每次归档会额外调用一次模型整理纪要，可能另计费。"],"side":["总结模型","可跟随对话模型，或指定其他模型与连接。"],"batch":["每卷消息数","设置每卷的条数上限。消息较长时会提前分卷。"],"keep":["保留近期原文","最近 4 至 20 条消息暂不归档，开场白始终保留。"],"undo":["撤销最新一卷","将本卷对应的原始消息恢复到后续对话中。"],"ledger":["长期记录","记录当前时间、人物关系、物品、约定与秘密，支持随时手动修改。"],"timePlace":["时间与地点","日期、时刻、天气和所在地点"],"relations":["人物关系","称呼、态度、信任与矛盾"],"inventory":["物品与状态","随身物品、余额、伤势与能力消耗"],"promises":["约定与伏笔","当前目标、尚未兑现的承诺和线索"],"blindspots":["人物知情范围","哪些角色已经得知此事，哪些还不知情"],"lookup":["查找分卷","输入卷号或纪要内容"],"pin":["固定分卷","固定卷在每轮对话中发送，保存修改后生效。"],"pinOnly":["仅看固定","只显示当前对话中已固定的分卷纪要。"],"needSave":["待保存","分卷和账本的修改尚未保存。"],"notFound":["无匹配结果","没有符合条件的分卷。"],"empty":["暂无分卷","暂无分卷纪要。有可归档的消息后，可手动整理。"],"blank":["已保留原文","空白纪要已恢复原文，其余修改已保存。"],"available":["按需调取","仅在分卷内容与当前对话相关时随本轮发送。"],"resident":["常驻","每轮对话发送时始终附带该分卷纪要。"],"semantic":["语义检索","可另接向量或重排模型，按含义查找旧事。默认关闭。检索旧卷需选均衡或精简。"],"embed":["向量召回","按含义查找相关资料。相似事件可能混在一起，重要约定建议固定到档案里。"],"rank":["模型重排","给候选资料重新排序。会多一次请求，建议先试向量召回。"],"privacy":["隐私与费用","启用后，本页各聊天的当前发言和候选资料会发往你指定的服务。外部服务可能另计费。"],"directOnly":["连接方式","可选其中一种，也可先召回再重排。每次发言最多等本机 1 秒、外部服务 2.2 秒，超时后照常发送。"],"test":["测试连接","测试连接只发送固定短句。"],"vectorError":["连接未成功","请核对接口地址、模型名、密钥及服务端跨域设置。"],"publicCards":["同时检索公开资料","将配套角色卡中已解锁的可见资料发送到检索接口。"],"index":["旧卷索引","提前处理旧卷，加快后续检索。使用外部服务时可能另计费。"],"enabledHere":["仅在本页启用","只保存地址和模型名。刷新后需重新启用，使用密钥的服务需重新填写密钥。"],"localPrivate":["本机检索","检索在本机完成。对话和归档仍使用各自的模型设置。"],"localChoice":["使用本机模型","请先在浏览器所在的电脑上启动检索工具。"],"long":["长聊记忆","按当前话题召回已归档的过往纪要，聊天记录原文不变。"],"lean":["精简","减少常带的纪要和每次调回的字数，始终保留账本和固定卷。"],"whole":["完整","沿用原来的发送方式，带上全部有效纪要。长聊时可切换到均衡，按话题调取旧卷。"],"balanced":["均衡","常带账本、固定卷和近期纪要，其他卷按话题调取。也可在发言里写「第 3 卷」或「第 12 楼」。"],"scenes":["摘录早期回复","只在长聊时选取早期回复中的原句。可能漏掉细节，原始消息不变。均衡至少保留最近 8 轮，精简至少保留 4 轮。"]};
const titleOf = key => PANEL_TEXT[key][0];
const hintOf = key => PANEL_TEXT[key][1];
for (const rx of REGEX_DEFS) {
  rx.copy = 'rx' + rx.id.slice(-3);
  rx.label = titleOf(rx.copy); rx.desc = hintOf(rx.copy);
}
const option = (id, copy) => ({ id, copy, label: titleOf(copy), desc: hintOf(copy) });
const AGENCY_ITEMS = [option('hemini_agency_strict', 'strict'), option('hemini_agency_semi', 'semi'), option('hemini_agency_full', 'full')];
const PACE_ITEMS = [option('hemini_pace_very_slow', 'verySlow'), option('hemini_pace_slow', 'slow'),
  option('hemini_pace_normal', 'normal'), option('hemini_pace_fast', 'fast')];
const STYLE_ITEMS = [option('style_1_bright_shuangwen', 'style1'), option('style_2_light_novel', 'style2'),
  option('style_3_witty_slice', 'style3'), option('style_4_ambiguous_tension', 'style4'), option('style_5_punchy_webnovel', 'style5')];
const CRAFT_ITEMS = [option('hemini_word_count_2000', 'words'), option('hemini_high_dialogue', 'dialogue'),
  option('craft_anti_cliche_kinematics', 'natural'), option('craft_character_stance_speech', 'persona')];
const MIND_MODES = [option('off','mindOff'), option('end','mindEnd'), option('inline','mindInline'), option('veil','mindVeil')];
const POV_MODES = [option('off','follow'), option('first','first'), option('second','second'), option('third','third')];

const SCHEMES = [
  {
    key: 'recommended', label: titleOf('recommended'), desc: hintOf('recommended'),
    patch: {
      hemini_agency_strict: false,
      hemini_agency_semi: true,
      hemini_agency_full: false,
      hemini_echo_player: true,
      hemini_pace_very_slow: false,
      hemini_pace_slow: false,
      hemini_pace_normal: true,
      hemini_pace_fast: false,
      hemini_word_count_2000: true,
      hemini_high_dialogue: true,
      craft_anti_cliche_kinematics: true,
      craft_character_stance_speech: true,
      style_1_bright_shuangwen: true,
      style_2_light_novel: false,
      style_3_witty_slice: false,
      style_4_ambiguous_tension: false,
      style_5_punchy_webnovel: false,
      hemini_r18_base: false,
      hemini_r18_gear_1_slow: false,
      hemini_r18_gear_2_conquest: false,
      hemini_r18_gear_3_wild: false,
      hemini_r18_bdsm: false,
      hemini_slate_cot: true,
    },
  },
  {
    key: 'hardcore', label: titleOf('hardcore'), desc: hintOf('hardcore'),
    patch: {
      hemini_agency_strict: true,
      hemini_agency_semi: false,
      hemini_agency_full: false,
      hemini_echo_player: false,
      hemini_slate_cot: true,
    },
  },
  {
    key: 'fast', label: titleOf('short'), desc: hintOf('short'),
    patch: {
      hemini_slate_cot: false,
    },
  },
  {
    key: 'intimate', label: titleOf('closePair'), desc: hintOf('closePair'),
    patch: {
      hemini_pace_very_slow: false,
      hemini_pace_slow: true,
      hemini_pace_normal: false,
      hemini_pace_fast: false,
      style_1_bright_shuangwen: false,
      style_2_light_novel: false,
      style_3_witty_slice: false,
      style_4_ambiguous_tension: true,
      style_5_punchy_webnovel: false,
      hemini_r18_base: true,
      hemini_r18_gear_1_slow: true,
      hemini_r18_gear_2_conquest: false,
      hemini_r18_gear_3_wild: false,
      hemini_r18_bdsm: false,
      hemini_slate_cot: true,
    },
  },
];

const TABS = ['narrative', 'style', 'intimate', 'memory', 'reader', 'engine', 'tools']
  .map(key => ({ key, label: titleOf(key), title: hintOf(key), icon: key }));

const ICON_PATHS = {
  reader: 'M4 6H28V26H4Z M9 11H23 M9 16H21 M9 21H17',
  memory: 'M4 9H28V28H4Z M2 4H30V9H2Z M12 14H20 M10 22H22',
  find: 'M23 14A9 9 0 1 1 5 14A9 9 0 1 1 23 14 M21 21L29 29',
  narrative: 'M16 1 19 12 31 16 19 19 16 31 13 19 1 16 13 12Z M16 7V24 M7 16H25',
  style: 'M16 28Q9 23 2 25V6Q10 4 16 10 22 4 30 6V25Q23 23 16 28V10 M6 12 12 14 M20 14 26 12',
  engine: 'M2 16Q16 5 30 16Q16 27 2 16Z M16 11A5 5 0 1 0 16.01 11Z M16 14A2 2 0 1 0 16.01 14Z',
  intimate: 'M16 27C10 22 4 17 4 11A6 6 0 0 1 16 9A6 6 0 0 1 28 11C28 17 22 22 16 27Z',
  tools: 'M16 7A9 9 0 1 0 16.01 7 M16 12A4 4 0 1 0 16.01 12 M16 3V7 M16 25V29 M3 16H7 M25 16H29 M6 6 9 9 M23 23 26 26 M6 26 9 23 M23 9 26 6',
  check: 'M6 16 13 23 26 9',
  emblem: 'M16 2 28 16 16 30 4 16Z M16 8 22 16 16 24 10 16Z M2 16H8 M24 16H30 M16 2V6 M16 26V30',
};

const TAB_OF_PROMPT = {};
for (const x of AGENCY_ITEMS) TAB_OF_PROMPT[x.id] = 'narrative';
for (const x of PACE_ITEMS) TAB_OF_PROMPT[x.id] = 'narrative';
TAB_OF_PROMPT.hemini_echo_player = 'narrative';
TAB_OF_PROMPT.hemini_pov_first = 'narrative';
TAB_OF_PROMPT.hemini_pov_second = 'narrative';
TAB_OF_PROMPT.hemini_pov_third = 'narrative';
TAB_OF_PROMPT.hemini_pov_dual = 'narrative';
TAB_OF_PROMPT.hemini_mind_end = 'reader';
TAB_OF_PROMPT.hemini_mind_inline = 'reader';
TAB_OF_PROMPT.hemini_mind_veil = 'reader';
TAB_OF_PROMPT.addon_guided_options = 'reader';
for (const x of CRAFT_ITEMS) TAB_OF_PROMPT[x.id] = 'style';
for (const x of STYLE_ITEMS) TAB_OF_PROMPT[x.id] = 'style';
for (const id of ['hemini_slate_cot', 'hemini_dynamic_guard']) TAB_OF_PROMPT[id] = 'engine';
for (const id of ['hemini_r18_base', 'hemini_r18_gear_1_slow', 'hemini_r18_gear_2_conquest', 'hemini_r18_gear_3_wild', 'hemini_r18_bdsm']) TAB_OF_PROMPT[id] = 'intimate';
TAB_OF_PROMPT.addon_story_summary = 'memory';
TAB_OF_PROMPT.addon_mvu_force = 'tools';
TAB_OF_PROMPT.addon_scene_clock = 'reader';
TAB_OF_PROMPT.hemini_cot_full_mode = 'engine';

const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[ch]));

const svgIcon = (name, cls) =>
  '<svg aria-hidden="true" class="' + (cls || 'glyph') + '" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' + ICON_PATHS[name] + '"/></svg>';

const clampNum = (v, lo, hi, step, dec) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  const snapped = Math.round(Math.min(hi, Math.max(lo, n)) / step) * step;
  return dec > 0 ? Number(snapped.toFixed(dec)) : Math.round(snapped);
};

const tipBtn = (title, body, aria) =>
  '<button type="button" class="hint" aria-label="' + esc(aria || ('说明：' + title)) + '" data-tip-t="' + esc(title) + '" data-tip-b="' + esc(body) + '">?</button>';

const toggleSwitch = (act, checked, label, disabled) =>
  '<button type="button" class="sw-btn' + (checked ? ' active' : '') + '" role="switch" aria-checked="' + (checked ? 'true' : 'false') + '" aria-label="' + esc(label) + '" data-act="' + esc(act) + '"' + (disabled ? ' disabled' : '') + '><span class="sw-knob" aria-hidden="true"></span></button>';

// ── 宿主持久化适配器（SillyTavern 1.19 + 酒馆助手 JS-Slash-Runner） ──
function createAdapter() {
  const getST = () => {
    try { return W.SillyTavern && typeof W.SillyTavern.getContext === 'function' ? pocket.context(W.SillyTavern.getContext()) : null; }
    catch { return null; }
  };
  const getTH = () => {
    try { return SCRIPT_W.TavernHelper || W.TavernHelper || null; } catch { return null; }
  };
  const getLT = () => {
    try { return W.__stx && typeof W.__stx.call === 'function' ? W.__stx : null; } catch { return null; }
  };

  let stOpenAiMod = null;
  let stOpenAiTried = false;
  async function loadStOpenAi() {
    if (stOpenAiTried) return stOpenAiMod;
    stOpenAiTried = true;
    const targetUrl = (() => {
      try {
        if (W.location && /^https?:/.test(W.location.protocol)) {
          return new URL('/scripts/openai.js', W.location.href).href;
        }
      } catch { }
      return './scripts/openai.js';
    })();
    try {
      // 在顶层 SillyTavern window 领域执行 import，命中真实在线的 promptManager 单例（避免在脚本 iframe 中加载出空副本）
      const hostImport = (SCRIPT_W !== W && typeof W.Function === 'function')
        ? W.Function('u', 'return import(u)')
        : (u => import(u));
      stOpenAiMod = await hostImport(targetUrl);
    } catch { stOpenAiMod = null; }
    return stOpenAiMod;
  }

  function findRegexMatch(list, def) {
    if (!Array.isArray(list)) return null;
    return list.find(r => r && String(r.id || '') === def.id)
      || list.find(r => r && String(r.scriptName || r.script_name || '').includes(def.matchName))
      || null;
  }

  function readPromptMapFromOai(oai, activeCharId) {
    const map = {};
    const prompts = Array.isArray(oai && oai.prompts) ? oai.prompts : [];
    for (const p of prompts) {
      if (p && p.identifier) map[p.identifier] = p.enabled !== false;
    }
    const orders = Array.isArray(oai && oai.prompt_order) ? oai.prompt_order : [];
    const pickOrder = cid => cid == null ? null : orders.find(po => po && Number(po.character_id) === Number(cid) && Array.isArray(po.order));
    const chosen = pickOrder(activeCharId) || pickOrder(100001) || pickOrder(100000) || orders.find(po => po && Array.isArray(po.order));
    if (chosen) {
      for (const item of chosen.order) {
        if (item && item.identifier) map[item.identifier] = item.enabled !== false;
      }
    }
    return map;
  }

  function applyPromptDiffToOrders(orders, diff, extraCharIds) {
    if (!Array.isArray(orders)) return;
    const targets = new Set(['100000', '100001']);
    for (const cid of extraCharIds || []) {
      if (cid != null && cid !== '') targets.add(String(cid));
    }
    for (const po of orders) {
      if (!po || !Array.isArray(po.order)) continue;
      if (targets.size && !targets.has(String(po.character_id))) continue;
      for (const item of po.order) {
        if (item && Object.prototype.hasOwnProperty.call(diff, item.identifier)) {
          item.enabled = !!diff[item.identifier];
        }
      }
    }
  }

  function applyPromptDiffToList(prompts, diff) {
    if (!Array.isArray(prompts)) return;
    for (const p of prompts) {
      if (p && Object.prototype.hasOwnProperty.call(diff, p.identifier)) {
        p.enabled = !!diff[p.identifier];
      }
    }
  }

  async function load() {
    const ctx = getST();
    const pm = ctx && typeof ctx.getPresetManager === 'function' ? ctx.getPresetManager('openai') : null;
    const th = getTH();
    const lt = getLT();
    const hasStSave = !!(pm && typeof pm.savePreset === 'function');
    const isLT = !hasStSave && !!lt;
    const oai = (ctx && ctx.chatCompletionSettings) || {};
    let presetName = '';
    try { presetName = String((pm && pm.getSelectedPresetName && pm.getSelectedPresetName()) || oai.preset_settings_openai || ''); } catch { }

    const prompts = {};
    let foundCount = 0;
    let params = { ...DEFAULT_PARAMS };
    const regexes = {};
    let regexAvailable = false;

    if (isLT) {
      let ltData = null;
      try { ltData = await lt.call('presetEntries'); } catch { ltData = null; }
      if (ltData && ltData.name) presetName = String(ltData.name);
      const ltEntries = Array.isArray(ltData && ltData.entries) ? ltData.entries : null;
      if (ltEntries && ltEntries.length) {
        const byId = new Map(ltEntries.map(e => [String(e.id), e]));
        for (const id of MANAGED_PROMPTS) {
          if (byId.has(id)) {
            prompts[id] = !!byId.get(id).on;
            foundCount++;
          } else {
            prompts[id] = !!DEFAULT_PROMPTS[id];
          }
        }
      } else {
        const fallback = readPromptMapFromOai(oai, null);
        for (const id of MANAGED_PROMPTS) {
          if (Object.prototype.hasOwnProperty.call(fallback, id)) {
            prompts[id] = !!fallback[id];
            foundCount++;
          } else {
            prompts[id] = !!DEFAULT_PROMPTS[id];
          }
        }
      }
      const lp = (ltData && ltData.params) || oai || {};
      params = {
        temperature: clampNum(lp.temperature ?? DEFAULT_PARAMS.temperature, 0, 2, 0.01, 2),
        top_p: clampNum(lp.top_p ?? DEFAULT_PARAMS.top_p, 0, 1, 0.01, 2),
        openai_max_tokens: clampNum(lp.max_tokens ?? lp.openai_max_tokens ?? DEFAULT_PARAMS.openai_max_tokens, 256, 8192, 1, 0),
        reasoning_effort: normEffort(lp.reasoning_effort),
        show_thoughts: typeof lp.show_thoughts === 'boolean' ? lp.show_thoughts : DEFAULT_PARAMS.show_thoughts,
      };
      if (th && typeof th.getTavernRegexes === 'function') {
        try {
          const rxList = th.getTavernRegexes({ type: 'preset' }) || [];
          for (const def of REGEX_DEFS) {
            const hit = findRegexMatch(rxList, def);
            if (hit) {
              regexes[def.id] = hit.enabled !== undefined ? !!hit.enabled : !hit.disabled;
              regexAvailable = true;
            } else {
              regexes[def.id] = def.defaultOn;
            }
          }
        } catch { }
      }
      const isHemini = CORE_SIGNATURE_IDS.every(id => ltEntries ? ltEntries.some(e => e.id === id) : Object.prototype.hasOwnProperty.call(readPromptMapFromOai(oai, null), id));
      return {
        kind: 'lt',
        hostLabel: 'LightTavern',
        scopeLabel: '仅对当前对局生效',
        presetName: presetName || '当前预设',
        isHemini: isHemini || foundCount >= 20,
        canWritePrompts: !!ltEntries,
        canWriteParams: false,
        canWriteRegex: regexAvailable && !!(th && typeof th.replaceTavernRegexes === 'function'),
        regexAvailable,
        prompts,
        params,
        regexes,
      };
    }

    // SillyTavern 模式（或离线降级预览）
    let activeCharId = null;
    if (hasStSave) {
      const mod = await loadStOpenAi();
      try {
        const ac = mod && mod.promptManager && mod.promptManager.activeCharacter;
        if (ac && ac.id != null) activeCharId = ac.id;
      } catch { }
    }
    const rawSaved = (pm && presetName && typeof pm.getCompletionPresetByName === 'function')
      ? pm.getCompletionPresetByName(presetName)
      : null;
    const oaiMap = readPromptMapFromOai(oai, activeCharId);
    const savedMap = rawSaved ? readPromptMapFromOai(rawSaved, activeCharId) : {};
    const mergedMap = Object.keys(oaiMap).length ? { ...savedMap, ...oaiMap } : savedMap;
    for (const id of MANAGED_PROMPTS) {
      if (Object.prototype.hasOwnProperty.call(mergedMap, id)) {
        prompts[id] = !!mergedMap[id];
        foundCount++;
      } else {
        prompts[id] = !!DEFAULT_PROMPTS[id];
      }
    }
    const rawTemp = oai.temp_openai ?? oai.temperature ?? (rawSaved && rawSaved.temperature) ?? DEFAULT_PARAMS.temperature;
    const rawTopP = oai.top_p_openai ?? oai.top_p ?? (rawSaved && rawSaved.top_p) ?? DEFAULT_PARAMS.top_p;
    const rawMaxT = oai.openai_max_tokens ?? (rawSaved && rawSaved.openai_max_tokens) ?? DEFAULT_PARAMS.openai_max_tokens;
    const rawEffort = oai.reasoning_effort ?? (rawSaved && rawSaved.reasoning_effort) ?? DEFAULT_PARAMS.reasoning_effort;
    const rawShowTh = typeof oai.show_thoughts === 'boolean'
      ? oai.show_thoughts
      : (rawSaved && typeof rawSaved.show_thoughts === 'boolean' ? rawSaved.show_thoughts : DEFAULT_PARAMS.show_thoughts);
    params = {
      temperature: clampNum(rawTemp, 0, 2, 0.01, 2),
      top_p: clampNum(rawTopP, 0, 1, 0.01, 2),
      openai_max_tokens: clampNum(rawMaxT, 256, 8192, 1, 0),
      reasoning_effort: normEffort(rawEffort),
      show_thoughts: !!rawShowTh,
    };

    const stRxList = (oai.extensions && Array.isArray(oai.extensions.regex_scripts) && oai.extensions.regex_scripts)
      || (rawSaved && rawSaved.extensions && Array.isArray(rawSaved.extensions.regex_scripts) && rawSaved.extensions.regex_scripts)
      || null;
    if (stRxList) {
      for (const def of REGEX_DEFS) {
        const hit = findRegexMatch(stRxList, def);
        if (hit) {
          regexes[def.id] = !hit.disabled;
          regexAvailable = true;
        } else {
          regexes[def.id] = def.defaultOn;
        }
      }
    } else if (th && typeof th.getTavernRegexes === 'function') {
      try {
        const rxList = th.getTavernRegexes({ type: 'preset' }) || [];
        for (const def of REGEX_DEFS) {
          const hit = findRegexMatch(rxList, def);
          if (hit) {
            regexes[def.id] = hit.enabled !== undefined ? !!hit.enabled : !hit.disabled;
            regexAvailable = true;
          } else {
            regexes[def.id] = def.defaultOn;
          }
        }
      } catch { }
    }

    const canWriteSt = hasStSave && !!(ctx && ctx.chatCompletionSettings);
    const isHemini = CORE_SIGNATURE_IDS.every(id => Object.prototype.hasOwnProperty.call(mergedMap, id)) || foundCount >= 20;
    return {
      kind: canWriteSt ? 'st' : 'readonly',
      hostLabel: canWriteSt ? 'SillyTavern' : '只读预览',
      scopeLabel: canWriteSt ? '写入当前预设' : '当前环境未开放预设写入',
      presetName: presetName || (canWriteSt ? '未命名预设' : 'Hemini（预览）'),
      isHemini: canWriteSt ? isHemini : true,
      canWritePrompts: canWriteSt,
      canWriteParams: canWriteSt,
      canWriteRegex: canWriteSt && regexAvailable,
      regexAvailable,
      prompts,
      params,
      regexes,
      activeCharId,
    };
  }

  function setInputVal(sel, val) {
    try {
      const el = D.querySelector(sel);
      if (!el) return;
      el.value = String(val);
    } catch { }
  }
  function setCheckVal(sel, val) {
    try {
      const el = D.querySelector(sel);
      if (!el) return;
      el.checked = !!val;
    } catch { }
  }

  async function save(env, promptDiff, paramDiff, regexDiff) {
    const promptKeys = Object.keys(promptDiff);
    const paramKeys = Object.keys(paramDiff);
    const regexKeys = Object.keys(regexDiff);

    if (env.kind === 'lt') {
      const lt = getLT();
      const th = getTH();
      if (!lt) throw new Error('未检测到 LightTavern 运行桥');
      for (const id of promptKeys) {
        const res = await lt.call('setPresetEntry', [id, !!promptDiff[id]]);
        if (!res) throw new Error('条目写入未成功：' + id);
      }
      if (regexKeys.length && th && typeof th.getTavernRegexes === 'function' && typeof th.replaceTavernRegexes === 'function') {
        const cur = th.getTavernRegexes({ type: 'preset' }) || [];
        const next = cur.map(r => {
          const def = REGEX_DEFS.find(x => String(r.id || '') === x.id || String(r.script_name || '').includes(x.matchName));
          if (def && Object.prototype.hasOwnProperty.call(regexDiff, def.id)) {
            return { ...r, enabled: !!regexDiff[def.id] };
          }
          return r;
        });
        await th.replaceTavernRegexes(next, { type: 'preset' });
      }
      return { note: '已应用到当前对局，下一轮生成生效' };
    }

    if (env.kind !== 'st') {
      throw new Error('当前环境仅支持只读预览');
    }

    const ctx = getST();
    const pm = ctx && ctx.getPresetManager && ctx.getPresetManager('openai');
    const oai = ctx && ctx.chatCompletionSettings;
    if (!ctx || !pm || !oai) throw new Error('未获取到酒馆预设管理器');

    const name = String((pm.getSelectedPresetName && pm.getSelectedPresetName()) || env.presetName || '');
    const mod = await loadStOpenAi();
    const extraCids = [];
    try {
      const ac = mod && mod.promptManager && mod.promptManager.activeCharacter;
      if (ac && ac.id != null) extraCids.push(ac.id);
    } catch { }
    if (env.activeCharId != null) extraCids.push(env.activeCharId);

    // 1. 更新内存中的实时 oai_settings（仅改变更项，完整保留 tavern_helper 与其他条目）
    if (promptKeys.length) {
      applyPromptDiffToList(oai.prompts, promptDiff);
      applyPromptDiffToOrders(oai.prompt_order, promptDiff, extraCids);
    }
    if (Object.prototype.hasOwnProperty.call(paramDiff, 'temperature')) {
      oai.temp_openai = paramDiff.temperature;
      setInputVal('#temp_openai', paramDiff.temperature);
      setInputVal('#temp_counter_openai', paramDiff.temperature);
    }
    if (Object.prototype.hasOwnProperty.call(paramDiff, 'top_p')) {
      oai.top_p_openai = paramDiff.top_p;
      setInputVal('#top_p_openai', paramDiff.top_p);
      setInputVal('#top_p_counter_openai', paramDiff.top_p);
    }
    if (Object.prototype.hasOwnProperty.call(paramDiff, 'openai_max_tokens')) {
      oai.openai_max_tokens = paramDiff.openai_max_tokens;
      setInputVal('#openai_max_tokens', paramDiff.openai_max_tokens);
    }
    if (Object.prototype.hasOwnProperty.call(paramDiff, 'reasoning_effort')) {
      oai.reasoning_effort = paramDiff.reasoning_effort;
      setInputVal('#openai_reasoning_effort', paramDiff.reasoning_effort);
    }
    if (Object.prototype.hasOwnProperty.call(paramDiff, 'show_thoughts')) {
      oai.show_thoughts = !!paramDiff.show_thoughts;
      setCheckVal('#openai_show_thoughts', !!paramDiff.show_thoughts);
    }
    if (regexKeys.length && oai.extensions && Array.isArray(oai.extensions.regex_scripts)) {
      for (const def of REGEX_DEFS) {
        if (!Object.prototype.hasOwnProperty.call(regexDiff, def.id)) continue;
        const hit = findRegexMatch(oai.extensions.regex_scripts, def);
        if (hit) hit.disabled = !regexDiff[def.id];
      }
    }

    // 2. 同步写入预设对象并调用 savePreset(name, preset, { skipUpdate: true })，避免触发 select.change 重载面板
    let savedToFile = false;
    const savedPreset = (name && typeof pm.getCompletionPresetByName === 'function')
      ? pm.getCompletionPresetByName(name)
      : null;
    if (savedPreset && typeof savedPreset === 'object') {
      if (promptKeys.length) {
        applyPromptDiffToList(savedPreset.prompts, promptDiff);
        applyPromptDiffToOrders(savedPreset.prompt_order, promptDiff, extraCids);
      }
      if (Object.prototype.hasOwnProperty.call(paramDiff, 'temperature')) savedPreset.temperature = paramDiff.temperature;
      if (Object.prototype.hasOwnProperty.call(paramDiff, 'top_p')) savedPreset.top_p = paramDiff.top_p;
      if (Object.prototype.hasOwnProperty.call(paramDiff, 'openai_max_tokens')) savedPreset.openai_max_tokens = paramDiff.openai_max_tokens;
      if (Object.prototype.hasOwnProperty.call(paramDiff, 'reasoning_effort')) savedPreset.reasoning_effort = paramDiff.reasoning_effort;
      if (Object.prototype.hasOwnProperty.call(paramDiff, 'show_thoughts')) savedPreset.show_thoughts = !!paramDiff.show_thoughts;
      if (regexKeys.length && savedPreset.extensions && Array.isArray(savedPreset.extensions.regex_scripts)) {
        for (const def of REGEX_DEFS) {
          if (!Object.prototype.hasOwnProperty.call(regexDiff, def.id)) continue;
          const hit = findRegexMatch(savedPreset.extensions.regex_scripts, def);
          if (hit) hit.disabled = !regexDiff[def.id];
        }
      }
      await pm.savePreset(name, savedPreset, { skipUpdate: true });
      savedToFile = true;
    }

    // Pocket keeps the live regex list in the active phone preset.
    if (typeof ctx.saveSettings === 'function') {
      try { await ctx.saveSettings(); } catch { ctx.saveSettingsDebounced && ctx.saveSettingsDebounced(); }
    } else if (typeof ctx.saveSettingsDebounced === 'function') {
      ctx.saveSettingsDebounced();
    }
    try { mod && mod.promptManager && typeof mod.promptManager.render === 'function' && mod.promptManager.render(false); } catch { }

    return {
      note: savedToFile
        ? ('已保存到预设「' + name + '」')
        : '已应用到当前会话，请在预设栏手动点一次保存',
    };
  }

  async function refreshPromptManager() {
    try {
      const mod = await loadStOpenAi();
      mod && mod.promptManager && typeof mod.promptManager.render === 'function' && mod.promptManager.render(false);
    } catch { }
  }

  return { load, save, refreshPromptManager, getST, loadStOpenAi, readPromptMapFromOai };
}

// ── 派生状态与互斥辅助 ──
function getAgency(p) {
  if (p.hemini_agency_strict && !p.hemini_agency_semi && !p.hemini_agency_full) return 'hemini_agency_strict';
  if (p.hemini_agency_semi && !p.hemini_agency_strict && !p.hemini_agency_full) return 'hemini_agency_semi';
  if (p.hemini_agency_full && !p.hemini_agency_strict && !p.hemini_agency_semi) return 'hemini_agency_full';
  const count = (p.hemini_agency_strict ? 1 : 0) + (p.hemini_agency_semi ? 1 : 0) + (p.hemini_agency_full ? 1 : 0);
  if (count === 0) return 'none';
  return 'multi';
}

function getPace(p) {
  const on = PACE_ITEMS.filter(x => !!p[x.id]);
  if (on.length === 1) return on[0].id;
  return on.length === 0 ? 'none' : 'multi';
}

function getStyle(p) {
  const on = STYLE_ITEMS.filter(s => !!p[s.id]);
  if (on.length === 1) return on[0].id;
  return on.length === 0 ? 'none' : 'multi';
}

function readBoolPref(key, fallback) {
  try {
    const v = W.localStorage.getItem(key);
    if (v === '1' || v === 'true') return true;
    if (v === '0' || v === 'false') return false;
  } catch { }
  return fallback;
}
function writeBoolPref(key, val) {
  try { W.localStorage.setItem(key, val ? '1' : '0'); } catch { }
}
const readBdsmPref = () => readBoolPref(BDSM_PREF_KEY, false);
const writeBdsmPref = v => writeBoolPref(BDSM_PREF_KEY, !!v);
const readQuickBarFold = () => readBoolPref(QUICKBAR_FOLD_KEY, false);
const writeQuickBarFold = v => writeBoolPref(QUICKBAR_FOLD_KEY, !!v);

function getPovMode(p) {
  const f = !!p.hemini_pov_first;
  const s = !!p.hemini_pov_second;
  const t = !!p.hemini_pov_third;
  const n = (f ? 1 : 0) + (s ? 1 : 0) + (t ? 1 : 0);
  if (n === 0) return 'off';
  if (n > 1) return 'multi';
  return f ? 'first' : s ? 'second' : 'third';
}

// 底栏只认完整预设。用同一份快捷组合做匹配，读取和渲染都不改用户开关。
function getR18Level(p) {
  for (let n = 0; n <= 3; n++) {
    const preset = {};
    applyR18Level(preset, n, !!p.hemini_r18_bdsm);
    if (Object.keys(preset).every(id => !!p[id] === preset[id])) return n;
  }
  if (p.hemini_r18_base && !p.hemini_r18_gear_1_slow && !p.hemini_r18_gear_2_conquest &&
      !p.hemini_r18_gear_3_wild && !p.hemini_r18_bdsm) return 'base';
  return 'custom';
}

// 底栏数字指快捷档。仅开底座时亮 0，用户主动点 0 仍会关闭全部条目。
function quickR18Level(p) {
  const lv = getR18Level(p);
  return lv === 'base' ? 0 : lv;
}

function r18Label(lv) {
  return lv === 'base' ? '仅底座' : lv === 'custom' ? '自定义' : lv + ' 档';
}

function renderIntimate(locked, draft) {
  const p = draft.prompts;
  const lv = getR18Level(p);
  const cards = [
    ['hemini_r18_gear_1_slow', '慢火温存', '放慢节奏，分阶段描写情绪和触感。'],
    ['hemini_r18_gear_2_conquest', '强势征服', '加快节奏，突出主动引导与交锋。'],
    ['hemini_r18_gear_3_wild', '狂野极限', '增加高强度描写。底栏 3 档会同时选中「强势征服」。'],
  ].map(([id, title, desc]) =>
    '<button type="button" class="mode-card rose" role="checkbox" aria-checked="' + !!p[id] + '" data-act="prompt|' + id + '"' + (locked ? ' disabled' : '') + '>' +
      '<span class="mode-copy">' +
        '<span class="set-title"><b>' + esc(title) + '</b></span>' +
        '<small>' + esc(desc) + '</small>' +
      '</span>' +
      '<span class="style-mark" aria-hidden="true">' + svgIcon('check') + '</span>' +
    '</button>'
  ).join('');

  function row(act, checked, title, desc, key) {
    return '<div class="set-row" data-setting="' + key + '">' +
      '<div class="set-copy"><span class="set-title"><b>' + esc(title) + '</b></span><small>' + esc(desc) + '</small></div>' +
      toggleSwitch(act, !!checked, title, locked) +
    '</div>';
  }

  return '<div class="sec-lbl"><span>亲密细调</span>' +
      '<span class="tag' + (lv === 0 ? '' : ' rose') + '" aria-live="polite">' + r18Label(lv) + '</span>' +
      (lv === 0 ? '' : '<button type="button" class="plain sm grave sec-act" data-act="r18lv|0"' + (locked ? ' disabled' : '') + '>全部关闭</button>') +
    '</div>' +
    '<p class="sec-note">底栏数字切换整套组合。这里逐项调整，保存后生效。</p>' +
    row('prompt|hemini_r18_base', p.hemini_r18_base, 'R18 底座', '单开底座时底栏也亮 0。点 0 会全部关闭。', 'intBase') +
    '<div class="sec-lbl">描写风格 · 可多选</div>' +
    '<div class="mode-list" data-setting="intChoices" role="group" aria-label="描写风格">' + cards + '</div>' +
    (p.hemini_r18_gear_1_slow && p.hemini_r18_gear_2_conquest ?
      '<p class="sec-note">「慢火」和「强势」对节奏的要求不同。可以保留混搭，想让节奏更稳定时选一个即可。</p>' : '') +
    row('prompt|hemini_r18_bdsm', p.hemini_r18_bdsm, '当前组合 · BDSM', '保存后写入当前预设，不改变快捷档偏好。', 'intBdsm') +
    '<div class="sec-lbl">底栏快捷档<span class="tag">仅本机</span></div>' +
    row('r18bdsm', draft.bdsmPref, '快捷 3 档包含 BDSM', '保存后，下次点底栏 3 时生效。当前组合不变。', 'intPref');
}

function applyR18Level(p, lv, bdsmEnabled) {
  const n = Number(lv) || 0;
  if (n <= 0) {
    p.hemini_r18_base = false;
    p.hemini_r18_gear_1_slow = false;
    p.hemini_r18_gear_2_conquest = false;
    p.hemini_r18_gear_3_wild = false;
    p.hemini_r18_bdsm = false;
    return;
  }
  p.hemini_r18_base = true;
  p.hemini_r18_gear_1_slow = (n === 1);
  p.hemini_r18_gear_2_conquest = (n >= 2);
  p.hemini_r18_gear_3_wild = (n >= 3);
  p.hemini_r18_bdsm = (n >= 3) && !!bdsmEnabled;
}

function hasAnyR18(p) {
  return !!(p.hemini_r18_base || p.hemini_r18_gear_1_slow || p.hemini_r18_gear_2_conquest || p.hemini_r18_gear_3_wild || p.hemini_r18_bdsm);
}

function getMindMode(p) {
  const e = !!p.hemini_mind_end;
  const i = !!p.hemini_mind_inline;
  const v = !!p.hemini_mind_veil;
  const n = (e ? 1 : 0) + (i ? 1 : 0) + (v ? 1 : 0);
  if (n === 0) return 'off';
  if (n > 1) return 'multi';
  return e ? 'end' : i ? 'inline' : 'veil';
}

function getCotDisplay(rx) {
  const f = !!(rx && rx[RX_COT_FOLD]);
  const h = !!(rx && rx[RX_COT_HIDE]);
  if (f && !h) return 'fold';
  if (!f && h) return 'hide';
  if (f && h) return 'both';
  return 'raw';
}

function isSchemeActive(p, scheme) {
  return Object.entries(scheme.patch).every(([k, v]) => !!p[k] === !!v);
}

function computeDiff(saved, draft, env) {
  const prompts = {};
  const params = {};
  const regexes = {};
  const dirtyTabs = new Set();
  if (env.canWritePrompts) {
    for (const id of MANAGED_PROMPTS) {
      if (!!draft.prompts[id] !== !!saved.prompts[id]) {
        prompts[id] = !!draft.prompts[id];
        if (TAB_OF_PROMPT[id]) dirtyTabs.add(TAB_OF_PROMPT[id]);
      }
    }
  }
  if (env.canWriteParams) {
    if (Number(draft.params.temperature) !== Number(saved.params.temperature)) {
      params.temperature = Number(draft.params.temperature);
      dirtyTabs.add('engine');
    }
    if (Number(draft.params.top_p) !== Number(saved.params.top_p)) {
      params.top_p = Number(draft.params.top_p);
      dirtyTabs.add('engine');
    }
    if (Number(draft.params.openai_max_tokens) !== Number(saved.params.openai_max_tokens)) {
      params.openai_max_tokens = Number(draft.params.openai_max_tokens);
      dirtyTabs.add('engine');
    }
    if (normEffort(draft.params.reasoning_effort) !== normEffort(saved.params.reasoning_effort)) {
      params.reasoning_effort = normEffort(draft.params.reasoning_effort);
      dirtyTabs.add('engine');
    }
    if (Boolean(draft.params.show_thoughts) !== Boolean(saved.params.show_thoughts)) {
      params.show_thoughts = Boolean(draft.params.show_thoughts);
      dirtyTabs.add('engine');
    }
  }
  if (env.canWriteRegex) {
    for (const def of REGEX_DEFS) {
      if (!!draft.regexes[def.id] !== !!saved.regexes[def.id]) {
        regexes[def.id] = !!draft.regexes[def.id];
        dirtyTabs.add(['001','002','012'].includes(def.id.slice(-3)) ? 'memory' : def.id.endsWith('004') ? 'tools' : 'reader');
      }
    }
  }
  const bdsmPrefChanged = typeof draft.bdsmPref === 'boolean' && typeof saved.bdsmPref === 'boolean' && draft.bdsmPref !== saved.bdsmPref;
  if (bdsmPrefChanged) dirtyTabs.add('intimate');
  const wordsChanged = HeminiWords.changed(saved.words, draft.words);
  if (wordsChanged) dirtyTabs.add('style');
  const extraBdsm = bdsmPrefChanged ? 1 : 0;
  const count = Object.keys(prompts).length + Object.keys(params).length + Object.keys(regexes).length + extraBdsm + Number(wordsChanged);
  return { prompts, params, regexes, bdsmPrefChanged, wordsChanged, count, dirtyTabs };
}

// ── 样式表（Tideline v3 · 零圆角 / 最小 13px / 离线无外链 / 零双花括号） ──
const CSS = `
:host {
  all: initial;
  position: static;
  inset: auto;
  display: contents;
  pointer-events: none;
  color-scheme: dark;
  --bg: #0d1315;
  --surface: #141b1d;
  --raise: #1b2426;
  --sunk: #0a0f10;
  --ink: #ece7da;
  --ink2: #c2c6ba;
  --ink3: #a1a89d;
  --line: rgba(236, 231, 218, .11);
  --line2: rgba(236, 231, 218, .22);
  --line3: rgba(236, 231, 218, .42);
  --brass: #dba85c;
  --ember: #e8855a;
  --teal: #72c4b6;
  --rose: #f0758a;
  --brass-wash: rgba(219, 168, 92, .13);
  --teal-wash: rgba(114, 196, 182, .13);
  --rose-wash: rgba(240, 117, 138, .14);
  --plate: #ece7da;
  --plate-ink: #12191a;
  --fill: #dba85c;
  --on-fill: #17110a;
  --shade: rgba(0, 0, 0, .55);
  --veil: rgba(6, 9, 10, .78);
  --serif: "Songti SC", "Source Han Serif SC", "Noto Serif CJK SC", "Noto Serif SC", "STZhongsong", "STSong", "SimSun", serif;
  --sans: "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, sans-serif;
  --num: "Didot", "Bodoni 72", "Bodoni MT", "Palatino Linotype", "Book Antiqua", "Noto Serif", Georgia, "Songti SC", serif;
  --num-s: "Songti SC", "Source Han Serif SC", "Noto Serif CJK SC", Georgia, "Times New Roman", serif;
  --num-ink: .28px currentColor;
  --fs-1: 13px;
  --fs-2: 14px;
  --fs-3: 15px;
  --fs-4: 17px;
  --fs-5: 20px;
  --fs-6: 23px;
  --tr-0: .02em;
  --tr-1: .06em;
  --tr-2: .1em;
  --tr-3: .14em;
  --ease: cubic-bezier(.2, .7, .2, 1);
  font: var(--fs-3)/1.65 var(--sans);
  letter-spacing: var(--tr-0);
  text-align: left;
  font-variant-numeric: tabular-nums lining-nums;
  color: var(--ink);
  font-synthesis-style: none;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
:host(.light-ink) {
  color-scheme: light;
  -webkit-font-smoothing: auto;
  -moz-osx-font-smoothing: auto;
  --bg: #ebe5d6;
  --surface: #f6f1e6;
  --raise: #fffaf0;
  --sunk: #e6dfce;
  --ink: #27231c;
  --ink2: #4e493d;
  --ink3: #615b4c;
  --line: rgba(39, 35, 28, .13);
  --line2: rgba(39, 35, 28, .27);
  --line3: rgba(39, 35, 28, .48);
  --brass: #7d5010;
  --ember: #a03c20;
  --teal: #17625d;
  --rose: #a3203f;
  --brass-wash: rgba(125, 80, 16, .1);
  --teal-wash: rgba(23, 98, 93, .1);
  --rose-wash: rgba(163, 32, 63, .1);
  --plate: #27231c;
  --plate-ink: #f6f1e6;
  --fill: #d9a44c;
  --on-fill: #1c1408;
  --num-ink: .16px currentColor;
  --shade: rgba(60, 48, 28, .28);
  --veil: rgba(226, 218, 200, .68);
}
* { box-sizing: border-box; min-width: 0; scrollbar-width: thin; scrollbar-color: var(--line2) transparent; }
[hidden] { display: none !important; }
button, input { font: inherit; color: inherit; letter-spacing: inherit; border: 0; border-radius: 0; background: none; margin: 0; }
button {
  position: relative;
  padding: 0;
  min-height: 40px;
  cursor: pointer;
  display: inline-flex;
  gap: .5em;
  align-items: center;
  justify-content: center;
  line-height: 1.35;
  text-align: center;
  -webkit-tap-highlight-color: transparent;
  transition: color .18s, background-color .18s, border-color .18s, filter .18s, transform .18s var(--ease);
}
button:disabled { cursor: default; }
button:active:enabled { transform: translateY(1px); }
:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
:host([data-input=pointer]) :is(button, [role=button], [role=switch], [role=radio]):focus-visible { outline: none; }
h1, h2, h3, p { margin: 0; overflow-wrap: anywhere; }
h2[tabindex="-1"]:focus { outline: none; }
em { font-style: normal; }
small { font-size: var(--fs-1); }
p, small { text-wrap-style: pretty; }
.glyph { width: 1.25em; height: 1.25em; flex: none; stroke-width: 1.8; }

/* ── 主弹窗：潮位尺 + 票根切口 ── */
dialog {
  pointer-events: auto;
  position: fixed;
  inset: 0;
  margin: auto;
  padding: 0;
  border: 0;
  border-radius: 0;
  max-width: none;
  max-height: none;
  overflow: hidden;
  background: var(--surface) var(--grain, none) 0 0/192px 192px;
  background-blend-mode: soft-light;
  color: var(--ink);
  font: var(--fs-3)/1.65 var(--sans);
  box-shadow: 0 0 0 1px var(--line2), 0 40px 110px -24px rgba(0, 0, 0, .72);
  --hh: 66px;
  -webkit-mask:
    radial-gradient(circle 9px at 0 var(--hh), transparent 8.5px, #000 9px) 0 0/51% 100% no-repeat,
    radial-gradient(circle 9px at 100% var(--hh), transparent 8.5px, #000 9px) 100% 0/51% 100% no-repeat;
  mask:
    radial-gradient(circle 9px at 0 var(--hh), transparent 8.5px, #000 9px) 0 0/51% 100% no-repeat,
    radial-gradient(circle 9px at 100% var(--hh), transparent 8.5px, #000 9px) 100% 0/51% 100% no-repeat;
}
dialog[open] { display: flex; flex-direction: column; }
dialog::backdrop {
  background: var(--veil);
  -webkit-backdrop-filter: blur(6px) saturate(.85);
  backdrop-filter: blur(6px) saturate(.85);
}
dialog.hub { width: min(920px, 95vw); height: min(86dvh, 700px); }
dialog.confirm-dlg { width: min(490px, 92vw); height: fit-content; --hh: 58px; }

.dialogue { flex: 1; min-height: 0; display: flex; flex-direction: column; }
dialog.hub .dialogue {
  display: grid;
  grid-template-columns: 86px minmax(0, 1fr);
  grid-template-rows: 66px minmax(0, 1fr) auto;
}
dialog.hub .dialogue > header { grid-column: 2; grid-row: 1; }
dialog.hub .dialogue > .detail { grid-column: 2; grid-row: 2; }
dialog.hub .dialogue > .modal-foot { grid-column: 2; grid-row: 3; }

/* ── 左侧潮位尺导航 ── */
.staff {
  grid-column: 1;
  grid-row: 1 / -1;
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden auto;
  scrollbar-width: none;
  background: var(--sunk);
  box-shadow: inset -1px 0 0 var(--line);
}
.staff::-webkit-scrollbar { display: none; }
.staff::after {
  content: "";
  position: absolute;
  top: 66px;
  bottom: 0;
  right: 0;
  width: 6px;
  background: repeating-linear-gradient(0deg, var(--line3) 0 1px, transparent 1px 12px);
  pointer-events: none;
}
.staff-top {
  position: relative;
  flex: none;
  display: grid;
  place-items: center;
  height: 66px;
  color: var(--brass);
}
.staff-top::after {
  content: "";
  position: absolute;
  left: 12px;
  right: 0;
  bottom: 0;
  height: 1px;
  background: repeating-linear-gradient(90deg, var(--line3) 0 5px, transparent 5px 10px);
}
.staff-top .emblem { width: 28px; height: 28px; }
.staff-tab {
  flex: 0 1 70px;
  flex-direction: column;
  gap: 5px;
  width: 100%;
  min-height: 62px;
  padding: 8px 6px 8px 0;
  font-size: var(--fs-1);
  letter-spacing: var(--tr-1);
  color: var(--ink3);
}
.staff-tab .glyph { width: 20px; height: 20px; }
.staff-tab:hover { color: var(--ink); }
.staff-tab.active {
  z-index: 1;
  background: var(--surface);
  color: var(--ink);
  font-weight: 600;
  box-shadow: inset -3px 0 0 var(--brass), inset 0 1px 0 var(--line), inset 0 -1px 0 var(--line);
}
.staff-tab.active .glyph { color: var(--brass); }
.staff-tab:last-child { margin-top: auto; }
.staff-dot {
  position: absolute;
  top: 12px;
  right: 16px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--brass);
}
.staff-dot.rose { background: var(--rose); }
.staff-dot.teal { background: var(--teal); }
.upd-acts { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.upd-log { margin: 5px 0 0; padding-left: 16px; font-size: var(--fs-1); line-height: 1.55; color: var(--ink2); }
.upd-log li { margin: 2px 0; }

/* ── 顶栏与撕票虚线 ── */
.dialogue > header {
  flex: none;
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 66px;
  padding: 0 18px 0 26px;
  color: var(--ink);
}
.dialogue > header::after {
  content: "";
  position: absolute;
  left: 0;
  right: 12px;
  bottom: 0;
  height: 1px;
  background: repeating-linear-gradient(90deg, var(--line3) 0 5px, transparent 5px 10px);
}
dialog.confirm-dlg .dialogue > header { height: 58px; padding: 0 14px 0 22px; }
dialog.confirm-dlg .dialogue > header::after { left: 12px; }
.hd-title {
  flex: 1;
  display: flex;
  align-items: baseline;
  gap: 12px;
  min-width: 0;
  flex-wrap: wrap;
}
.dialogue > header h2 {
  font: 600 var(--fs-6)/1.25 var(--serif);
  letter-spacing: var(--tr-3);
  color: var(--ink);
  white-space: nowrap;
}
dialog.confirm-dlg .dialogue > header h2 { font-size: var(--fs-5); letter-spacing: var(--tr-2); }
.hd-meta {
  font-size: var(--fs-1);
  letter-spacing: var(--tr-1);
  color: var(--ink3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hd-meta b {
  font: 500 var(--fs-2)/1 var(--num-s);
  color: var(--ink2);
}
.close-btn {
  width: 38px;
  min-height: 38px;
  padding: 0;
  border: 1px solid var(--line2);
  font: 400 var(--fs-5)/1 var(--sans);
  color: var(--ink2);
  flex: none;
}
.close-btn:hover { color: var(--ink); border-color: var(--line3); background: var(--line); }

/* ── 内容滚动区 ── */
.detail {
  flex: 1;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 20px 26px 26px;
  --fade-pad: 26px;
}
@supports (animation-timeline: scroll()) {
  dialog.hub .detail {
    -webkit-mask: linear-gradient(180deg, #000 calc(100% - 28px), transparent) 0 0/100% calc(100% + 28px) no-repeat;
    mask: linear-gradient(180deg, #000 calc(100% - 28px), transparent) 0 0/100% calc(100% + 28px) no-repeat;
    animation: hm-edge-fade linear both;
    animation-timeline: scroll(self);
    animation-range: calc(100% - 28px - var(--fade-pad, 0px)) calc(100% - var(--fade-pad, 0px));
  }
  @keyframes hm-edge-fade {
    from { -webkit-mask-position: 0 -28px; mask-position: 0 -28px; }
    to { -webkit-mask-position: 0 0; mask-position: 0 0; }
  }
}
dialog.confirm-dlg .detail { padding: 18px 22px 20px; }
.confirm-copy { font-size: var(--fs-2); line-height: 1.75; color: var(--ink2); }
.confirm-copy b { color: var(--ink); font-weight: 600; }

.banner {
  margin: 0 0 18px;
  padding: 10px 14px;
  border: 1px solid var(--line2);
  border-left: 3px solid var(--brass);
  background: var(--raise);
  font-size: var(--fs-2);
  line-height: 1.6;
  color: var(--ink);
}
.banner.warn { border-left-color: var(--rose); background: var(--rose-wash); }
.banner.info { border-left-color: var(--teal); background: var(--teal-wash); }
.banner small { display: block; margin-top: 2px; color: var(--ink2); }

.sec-lbl {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 24px 0 10px;
  font: 600 var(--fs-1)/1.2 var(--sans);
  letter-spacing: var(--tr-1);
  color: var(--ink3);
}
.sec-lbl:first-child { margin-top: 0; }
.sec-lbl::after { content: ""; flex: 1; height: 1px; background: var(--line); order: 1; }
.sec-lbl .sec-act { margin-left: 4px; order: 2; }
.sec-note {
  margin: 0 0 12px;
  font-size: var(--fs-1);
  line-height: 1.65;
  color: var(--ink2);
}
.foot-note {
  margin: 18px 0 0;
  font-size: var(--fs-1);
  line-height: 1.65;
  color: var(--ink3);
}

/* ── 无边框状态标签（有框 = 能点） ── */
.tag {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  font-size: var(--fs-1);
  line-height: 1.45;
  letter-spacing: var(--tr-1);
  font-weight: 500;
  background: var(--line);
  color: var(--ink2);
  white-space: nowrap;
}
.tag.brass { background: var(--brass-wash); color: var(--brass); }
.tag.teal { background: var(--teal-wash); color: var(--teal); }
.tag.rose { background: var(--rose-wash); color: var(--rose); }

/* ── 按钮体系：实心板 / 细线框 / 素字 ── */
.primary, .plain {
  min-height: 40px;
  padding: 6px 18px;
  border: 1px solid transparent;
  font-size: var(--fs-2);
  letter-spacing: var(--tr-1);
  white-space: nowrap;
}
.primary { background: var(--fill); color: var(--on-fill); font-weight: 600; }
.primary:hover:enabled { filter: brightness(1.08); }
.plain { border-color: var(--line3); color: var(--ink); }
.plain:hover:enabled { border-color: var(--ink); background: var(--line); }
:is(.primary, .plain):disabled {
  background: none;
  color: var(--ink3);
  border: 1px dashed var(--line3);
  font-weight: 400;
}
.sm { min-height: 36px; padding: 4px 12px; font-size: var(--fs-1); }
.bare-sm { min-height: 38px; padding: 0 10px; font-size: var(--fs-1); color: var(--ink2); letter-spacing: var(--tr-1); }
.bare-sm:hover:enabled { color: var(--ink); }
.bare-sm:disabled { color: var(--ink3); }
.quiet {
  min-height: 38px;
  padding: 0 4px;
  color: var(--ink2);
  font-size: var(--fs-2);
  letter-spacing: var(--tr-1);
  box-shadow: inset 0 -1px 0 var(--line3);
}
.quiet:hover:enabled { color: var(--brass); box-shadow: inset 0 -1px 0 var(--brass); }
.grave:enabled { color: var(--rose); }
.plain.grave:enabled { border-color: var(--rose); color: var(--rose); }
.plain.grave:hover:enabled { background: var(--rose-wash); }
.quiet.grave:enabled { box-shadow: inset 0 -1px 0 var(--rose); }
.quiet.grave:hover:enabled { color: var(--rose); background: var(--rose-wash); box-shadow: inset 0 -1px 0 var(--rose); }

.hint {
  width: 34px;
  min-height: 34px;
  flex: none;
  font: 500 var(--fs-1)/1 var(--num-s);
  color: var(--ink3);
}
.hint::before {
  content: "";
  position: absolute;
  inset: 50% auto auto 50%;
  width: 20px;
  height: 20px;
  margin: -10px 0 0 -10px;
  border: 1px solid var(--line3);
  border-radius: 50%;
}
.hint:hover, .hint:focus-visible { color: var(--brass); }

/* ── 一键方案（2x2 均分） ── */
.scheme-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.scheme-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  width: 100%;
  justify-content: stretch;
  align-content: start;
  justify-items: start;
  gap: 6px;
  padding: 12px 14px;
  border: 1px solid var(--line2);
  background: var(--raise);
  text-align: left;
  color: var(--ink);
}
.scheme-card:hover:enabled { border-color: var(--line3); }
.scheme-card.active {
  border-color: var(--brass);
  background: var(--brass-wash);
  box-shadow: inset 0 -2px 0 var(--brass);
}
.scheme-card.rose.active {
  border-color: var(--rose);
  background: var(--rose-wash);
  box-shadow: inset 0 -2px 0 var(--rose);
}
.ruler-stop.rose[aria-checked="true"] {
  background: var(--rose-wash);
  border-color: var(--rose);
}
.ruler-cursor.rose { background: var(--rose); }
.scheme-head { display: flex; align-items: center; gap: 8px; width: 100%; }
.scheme-head b { font: 600 var(--fs-3)/1.3 var(--serif); letter-spacing: var(--tr-1); color: var(--ink); }
.scheme-card small { font-size: var(--fs-1); line-height: 1.5; color: var(--ink2); }

/* ── 专属记号：控制权三挡刻尺 ── */
.ruler-wrap { display: grid; gap: 0; }
.ruler-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.ruler-grid.cols-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.ruler-stop {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  width: 100%;
  justify-content: stretch;
  align-content: start;
  justify-items: start;
  gap: 6px;
  min-height: 82px;
  padding: 12px 14px;
  border: 1px solid var(--line2);
  margin-left: -1px;
  background: var(--surface);
  text-align: left;
  color: var(--ink2);
}
.ruler-stop:first-child { margin-left: 0; }
.ruler-stop:hover:enabled { border-color: var(--line3); z-index: 1; color: var(--ink); background: var(--raise); }
.ruler-stop[aria-checked=true] {
  z-index: 2;
  border-color: var(--brass);
  background: var(--brass-wash);
  color: var(--ink);
}
.ruler-stop .stop-hd { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.ruler-stop b { font: 600 var(--fs-3)/1.3 var(--serif); letter-spacing: var(--tr-1); color: var(--ink); }
.ruler-stop .stop-span { font-size: var(--fs-1); line-height: 1.35; color: var(--ink3); font-variant-numeric: tabular-nums; }
.ruler-stop[aria-checked=true] .stop-span { color: var(--brass); }
.ruler-stop small { font-size: var(--fs-1); line-height: 1.5; color: var(--ink2); text-wrap-style: pretty; }
.ruler-track {
  position: relative;
  height: 15px;
  background:
    linear-gradient(var(--line3), var(--line3)) 0 100%/100% 1px no-repeat,
    repeating-linear-gradient(90deg, var(--line2) 0 1px, transparent 1px 4.166%) 0 100%/100% 5px no-repeat,
    linear-gradient(var(--line3), var(--line3)) 16.666% 100%/1px 10px no-repeat,
    linear-gradient(var(--line3), var(--line3)) 50% 100%/1px 10px no-repeat,
    linear-gradient(var(--line3), var(--line3)) 83.333% 100%/1px 10px no-repeat,
    linear-gradient(var(--line2), var(--line2)) 100% 100%/1px 5px no-repeat;
}
.ruler-track.cols-4 {
  background:
    linear-gradient(var(--line3), var(--line3)) 0 100%/100% 1px no-repeat,
    repeating-linear-gradient(90deg, var(--line2) 0 1px, transparent 1px 4.166%) 0 100%/100% 5px no-repeat,
    linear-gradient(var(--line3), var(--line3)) 12.5% 100%/1px 10px no-repeat,
    linear-gradient(var(--line3), var(--line3)) 37.5% 100%/1px 10px no-repeat,
    linear-gradient(var(--line3), var(--line3)) 62.5% 100%/1px 10px no-repeat,
    linear-gradient(var(--line3), var(--line3)) 87.5% 100%/1px 10px no-repeat,
    linear-gradient(var(--line2), var(--line2)) 100% 100%/1px 5px no-repeat;
}
.ruler-cursor {
  position: absolute;
  bottom: -1px;
  width: 3px;
  height: 15px;
  margin-left: -1.5px;
  background: var(--brass);
  left: var(--pos, 50%);
  transition: left .25s var(--ease);
}

/* ── 开关行（潮痕直角滑块） ── */
.set-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  min-height: 54px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
}
.set-row:last-child { border-bottom: 0; }
.set-row.no-bot { border-bottom: 0; }
.set-row.no-bot + details.fold { margin-top: 0; }
.set-copy { display: grid; gap: 2px; }
.set-title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.set-title b { font: 600 var(--fs-3)/1.4 var(--sans); color: var(--ink); }
.set-copy small { font-size: var(--fs-1); line-height: 1.55; color: var(--ink2); }

.sw-btn {
  width: 44px;
  min-height: 40px;
  padding: 0;
  justify-content: flex-end;
}
.sw-knob {
  position: relative;
  display: block;
  width: 38px;
  height: 20px;
  border: 1px solid var(--line3);
  background: var(--sunk);
  transition: border-color .18s, background-color .18s;
}
.sw-knob::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 12px;
  height: 12px;
  background: var(--ink3);
  transition: transform .18s var(--ease), background-color .18s;
}
.sw-btn:hover:enabled .sw-knob { border-color: var(--ink2); }
.sw-btn.active .sw-knob { border-color: var(--fill); background: var(--fill); }
.sw-btn.active .sw-knob::after { transform: translateX(18px); background: var(--on-fill); }
.sw-btn:disabled .sw-knob { border-style: dashed; opacity: .55; }

/* ── 五选一文风票行 ── */
.style-list { display: grid; gap: 8px; }
.style-row {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) 28px;
  width: 100%;
  justify-content: stretch;
  align-items: center;
  gap: 14px;
  padding: 11px 16px;
  border: 1px solid var(--line2);
  background: var(--surface);
  text-align: left;
  color: var(--ink);
}
.style-row:hover:enabled { border-color: var(--line3); background: var(--raise); }
.style-row[aria-checked=true] {
  border-color: var(--brass);
  background: var(--brass-wash);
  box-shadow: inset 3px 0 0 var(--brass);
}
.style-no {
  font: 500 var(--fs-6)/1 var(--num);
  color: var(--ink3);
  letter-spacing: 0;
}
.style-row[aria-checked=true] .style-no { color: var(--brass); }
.style-body { display: grid; gap: 2px; width: 100%; }
.style-hd { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.style-hd b { font: 600 var(--fs-4)/1.3 var(--serif); letter-spacing: var(--tr-1); color: var(--ink); }
.style-body p { font-size: var(--fs-2); line-height: 1.6; color: var(--ink2); }
.style-body small { font-size: var(--fs-1); color: var(--ink3); }
.style-mark {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border: 1px solid var(--line2);
  color: transparent;
}
.style-row[aria-checked=true] .style-mark,
.mode-card[aria-checked=true] .style-mark {
  border-color: var(--fill);
  background: var(--fill);
  color: var(--on-fill);
}
.style-mark .glyph { width: 16px; height: 16px; stroke-width: 2.4; }

/* ── 单选模式卡片（思考模式 / 亲密挡位） ── */
.mode-list { display: grid; gap: 8px; }
.mode-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 28px;
  width: 100%;
  justify-content: stretch;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  border: 1px solid var(--line2);
  background: var(--surface);
  text-align: left;
  color: var(--ink);
}
.mode-card:hover:enabled { border-color: var(--line3); background: var(--raise); }
.mode-card[aria-checked=true] {
  border-color: var(--brass);
  background: var(--brass-wash);
  box-shadow: inset 3px 0 0 var(--brass);
}
.mode-card.rose[aria-checked=true] {
  border-color: var(--rose);
  background: var(--rose-wash);
  box-shadow: inset 3px 0 0 var(--rose);
}
.mode-card.rose[aria-checked=true] .style-mark {
  border-color: var(--rose);
  background: var(--rose);
  color: var(--bg);
}
.mode-copy { display: grid; gap: 3px; width: 100%; }
.mode-copy .set-title b { font: 600 var(--fs-3)/1.35 var(--serif); letter-spacing: var(--tr-1); }
.mode-copy small { font-size: var(--fs-1); line-height: 1.55; color: var(--ink2); }

/* ── 分段切换条（通用 / 主题） ── */
.seg-switch { display: inline-flex; flex-wrap: nowrap; }
.seg-chip {
  min-height: 38px;
  padding: 5px 14px;
  border: 1px solid var(--line2);
  margin-left: -1px;
  font-size: var(--fs-1);
  letter-spacing: var(--tr-1);
  color: var(--ink2);
  white-space: nowrap;
}
.seg-chip:first-child { margin-left: 0; }
.seg-chip:hover:enabled { border-color: var(--line3); color: var(--ink); z-index: 1; }
.seg-chip[aria-pressed=true] {
  position: relative;
  z-index: 2;
  border-color: var(--brass);
  background: var(--brass-wash);
  color: var(--ink);
  font-weight: 600;
}

/* ── 刻度滑条（采样参数） ── */
.ratio { display: grid; gap: 8px; padding: 12px 0; border-bottom: 1px solid var(--line); }
.ratio:last-child { border-bottom: 0; }
.ratio-top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.ratio-top > span { display: flex; align-items: center; gap: 6px; color: var(--ink); font-size: var(--fs-2); font-weight: 500; }
.ratio-val { display: flex; align-items: center; gap: 8px; }
.ratio output { font: 500 var(--fs-6)/1 var(--num); color: var(--ink); letter-spacing: 0; }
.step-btn {
  width: 30px;
  min-height: 30px;
  border: 1px solid var(--line2);
  font: 500 var(--fs-3)/1 var(--num-s);
  color: var(--ink2);
}
.step-btn:hover:enabled { border-color: var(--line3); color: var(--ink); background: var(--raise); }
.step-btn:disabled { border-style: dashed; color: var(--ink3); }
.ratio input[type=range] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 28px;
  cursor: pointer;
  background:
    linear-gradient(var(--brass), var(--brass)) 0 50%/var(--pct, 0%) 3px no-repeat,
    repeating-linear-gradient(90deg, var(--line3) 0 1px, transparent 1px 5%) 0 50%/100% 9px no-repeat,
    linear-gradient(var(--line2), var(--line2)) 0 50%/100% 1px no-repeat;
}
.ratio input[type=range]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 10px;
  height: 22px;
  background: var(--plate);
  border: 0;
  border-radius: 0;
}
.ratio input[type=range]::-moz-range-thumb {
  width: 10px;
  height: 22px;
  background: var(--plate);
  border: 0;
  border-radius: 0;
}
.ratio input[type=range]:disabled { cursor: default; opacity: .55; }
.ratio > small { color: var(--ink3); line-height: 1.5; }

/* ── 折叠明细 ── */
details.fold { border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); margin-top: 12px; }
details.fold summary {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  cursor: pointer;
  list-style: none;
  font-size: var(--fs-2);
  font-weight: 500;
  color: var(--ink2);
}
details.fold summary::-webkit-details-marker { display: none; }
details.fold summary > span { flex: 1; }
details.fold summary:hover { color: var(--ink); }
details.fold summary::after {
  content: "";
  width: 7px;
  height: 7px;
  margin-right: 4px;
  border-right: 1.5px solid var(--ink3);
  border-bottom: 1.5px solid var(--ink3);
  transform: rotate(45deg);
  transition: transform .2s var(--ease);
}
details.fold[open] > summary::after { transform: rotate(225deg); }
details.fold > .fold-body { padding: 0 0 6px; }

/* ── 底部操作栏（底单摘要 + 单一金色主按钮） ── */
.modal-foot {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px 18px;
  padding: 12px 22px 12px 26px;
  border-top: 1px solid var(--line2);
  background: var(--raise);
}
.foot-summary {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.foot-text {
  font-size: var(--fs-1);
  color: var(--ink2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.foot-acts { display: flex; align-items: center; gap: 8px; flex: none; }
dialog.confirm-dlg .modal-foot { padding: 12px 20px; justify-content: flex-end; }

/* ── 提示浮签与 Toast（置顶层，免受票根 mask 裁切） ── */
.hm-tip {
  position: fixed;
  z-index: 2147483646;
  margin: 0;
  width: max-content;
  max-width: min(320px, calc(100vw - 24px));
  padding: 11px 14px;
  border: 1px solid var(--line3);
  border-top: 2px solid var(--brass);
  background: var(--raise);
  color: var(--ink);
  box-shadow: 0 18px 44px -12px rgba(0, 0, 0, .62);
  font: 400 var(--fs-1)/1.65 var(--sans);
  pointer-events: none;
}
.hm-tip strong { display: block; margin-bottom: 3px; font: 600 var(--fs-2)/1.35 var(--serif); color: var(--ink); }
.hm-tip p { color: var(--ink2); }

.hm-toast {
  position: fixed;
  inset: max(20px, env(safe-area-inset-top)) auto auto 50%;
  z-index: 2147483647;
  margin: 0;
  border: 0;
  width: max-content;
  max-width: min(92vw, 460px);
  padding: 10px 18px;
  background: #10181a;
  color: #f3eee2;
  box-shadow: inset 3px 0 0 var(--brass), 0 0 0 1px var(--line2), 0 14px 34px -10px rgba(0, 0, 0, .65);
  font: 500 var(--fs-2)/1.45 var(--sans);
  letter-spacing: var(--tr-1);
  pointer-events: none;
  opacity: 0;
  transform: translate(-50%, -8px);
  transition: opacity .2s, transform .2s var(--ease);
}
:host(.light-ink) .hm-toast {
  background: var(--raise);
  color: var(--ink);
  box-shadow: inset 3px 0 0 var(--brass), 0 0 0 1px var(--line2), 0 12px 30px -10px var(--shade);
}
.hm-toast.err { box-shadow: inset 3px 0 0 var(--rose), 0 0 0 1px var(--line2), 0 14px 34px -10px rgba(0, 0, 0, .65); }
.hm-toast.show { opacity: 1; transform: translate(-50%, 0); }

/* ── 移动端适配（底部抽屉 + 潮位尺转底栏 + >=44px 触控热区） ── */
@media (max-width: 720px) {
  dialog.hub { width: 100vw; height: 92dvh; margin: auto 0 0; --hh: 56px; }
  dialog.confirm-dlg { width: 100vw; margin: auto 0 0; }
  dialog.hub .dialogue {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 56px minmax(0, 1fr) auto auto;
  }
  dialog.hub .dialogue > :is(header, .detail, .modal-foot) { grid-column: 1; }
  .dialogue > header { height: 56px; padding: 0 12px 0 16px; }
  .dialogue > header::after { left: 12px; right: 12px; }
  .dialogue > header h2 { font-size: var(--fs-5); letter-spacing: var(--tr-2); }
  .hd-meta { display: none; }
  .close-btn { width: 44px; min-height: 44px; }
  .detail { padding: 16px 16px 20px; --fade-pad: 20px; }
  .staff {
    grid-column: 1;
    grid-row: 4;
    flex-direction: row;
    padding-bottom: env(safe-area-inset-bottom);
    box-shadow: inset 0 1px 0 var(--line);
  }
  .staff::after {
    top: 0;
    bottom: auto;
    left: 0;
    right: 0;
    width: auto;
    height: 5px;
    background: repeating-linear-gradient(90deg, var(--line3) 0 1px, transparent 1px 12px);
  }
  .staff-top { display: none; }
  .staff-tab { flex: 1 1 0; min-height: 58px; padding: 10px 0 6px; gap: 3px; }
  .staff-tab.active { box-shadow: inset 0 3px 0 var(--brass); }
  .staff-tab:last-child { margin-top: 0; }
  .staff-dot { top: 8px; right: calc(50% - 20px); }
  .scheme-grid { grid-template-columns: minmax(0, 1fr); }
  .ruler-grid, .ruler-grid.cols-4 { grid-template-columns: minmax(0, 1fr); }
  .ruler-stop { margin-left: 0; margin-top: -1px; min-height: 64px; }
  .ruler-stop:first-child { margin-top: 0; }
  .ruler-track { display: none; }
  .ruler-stop[aria-checked=true] { box-shadow: inset 3px 0 0 var(--brass); }
  .style-row { grid-template-columns: 32px minmax(0, 1fr) 26px; gap: 10px; padding: 12px; }
  .style-no { font-size: var(--fs-5); -webkit-text-stroke: var(--num-ink); }
  .set-row { min-height: 58px; }
  .sw-btn, .hint, .primary, .plain, .seg-chip, .step-btn { min-height: 44px; }
  .step-btn { width: 40px; }
  .ratio input[type=range] { height: 44px; }
  .ratio input[type=range]::-webkit-slider-thumb { width: 14px; height: 30px; }
  .ratio input[type=range]::-moz-range-thumb { width: 14px; height: 30px; }
  .seg-switch { width: 100%; }
  .seg-chip { flex: 1 1 0; padding: 5px 4px; }
  .set-row.stack-sm { grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .modal-foot { flex-direction: column; align-items: stretch; padding: 10px 16px 12px; gap: 8px; }
  .foot-acts { display: flex; }
  .foot-acts > .primary, .foot-acts > .plain { flex: 1 1 auto; }
  dialog.confirm-dlg .modal-foot { padding-bottom: max(14px, env(safe-area-inset-bottom)); }
}

@media (prefers-reduced-motion: no-preference) {
  dialog[open] { animation: hm-fade .18s ease-out; }
  .dialogue { animation: hm-rise .24s var(--ease); }
  @keyframes hm-fade { from { opacity: 0; } }
  @keyframes hm-rise { from { opacity: 0; transform: translateY(8px); } }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: .01ms !important;
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
  }
}
`;

// ── 生成无缝织纹纸底（离屏 canvas，零静态图片体积） ──
function makeGrain() {
  try {
    const c = D.createElement('canvas');
    const n = 192;
    c.width = c.height = n;
    const g = c.getContext('2d');
    if (!g) return { url: '', isBlob: false };
    const img = g.createImageData(n, n);
    const d = img.data;
    let seed = 20261219;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const row = new Float32Array(n * n);
    const col = new Float32Array(n * n);
    const line = new Float32Array(n);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) line[x] = (rnd() - 0.5) * 0.4;
      let v = 0;
      for (let x = -48; x < n; x++) {
        v = v * 0.8 + line[(x + n) % n];
        if (x >= 0) row[y * n + x] = v;
      }
    }
    for (let x = 0; x < n; x++) {
      for (let y = 0; y < n; y++) line[y] = (rnd() - 0.5) * 0.56;
      let v = 0;
      for (let y = -48; y < n; y++) {
        v = v * 0.72 + line[(y + n) % n];
        if (y >= 0) col[y * n + x] = v;
      }
    }
    for (let i = 0, k = 0; i < d.length; i += 4, k++) {
      const v = 128 + row[k] * 28 + col[k] * 8 + (rnd() - 0.5) * 18;
      const b = Math.max(0, Math.min(255, v));
      d[i] = d[i + 1] = d[i + 2] = b;
      d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const dataUrl = c.toDataURL('image/png');
    try {
      const parts = dataUrl.split(',');
      const bin = atob(parts[1]);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      const UrlApi = W.URL || URL;
      const BlobCtor = W.Blob || Blob;
      const blobUrl = UrlApi.createObjectURL(new BlobCtor([arr], { type: 'image/png' }));
      return { url: blobUrl, isBlob: true };
    } catch {
      return { url: dataUrl, isBlob: false };
    }
  } catch {
    return { url: '', isBlob: false };
  }
}

// ── 主题检测（默认跟随酒馆主题，作用于设置面板与剧情总结档案） ──
let themeMode = 'auto';
function readSavedTheme() {
  themeMode = 'auto';
  try {
    const savedT = W.localStorage.getItem(THEME_KEY);
    if (savedT === 'auto' || savedT === 'dark' || savedT === 'light') themeMode = savedT;
  } catch { }
}
readSavedTheme();

function detectHostLight() {
  try {
    const el = D.getElementById('chat') || D.body || D.documentElement;
    const cs = W.getComputedStyle(el).color || '';
    const nums = cs.match(/[\d.]+/g);
    if (!nums || nums.length < 3) return false;
    const scale = cs.startsWith('color(') ? 255 : 1;
    return (Number(nums[0]) * 0.213 + Number(nums[1]) * 0.715 + Number(nums[2]) * 0.072) * scale < 136;
  } catch {
    return false;
  }
}

function applyTheme(hostEl) {
  const isLight = themeMode === 'light' ? true : themeMode === 'dark' ? false : detectHostLight();
  hostEl.classList.toggle('light-ink', isLight);
  // 清理早期版本遗留的正文主题样式节点
  try {
    const stale = D.getElementById('hemini-prose-theme');
    if (stale) stale.remove();
  } catch { }
}

const adapter = createAdapter();

async function openPanel() {
if (activeTeardown) {
  try { activeTeardown(true); } catch { }
}
readSavedTheme();
// ── 挂载 Shadow DOM ──
const prevFocus = D.activeElement;
const host = D.createElement('div');
host.id = HOST_ID;
const root = host.attachShadow({ mode: 'open' });
const styleEl = D.createElement('style');
styleEl.textContent = WINDOW_CSS + "\n/* 仅补充原版没有的控件。沿用面板原有配色、字阶、选中态和手机布局。 */\n.lab-find { gap: 6px; min-height: 38px; color: var(--ink2); font-size: var(--fs-1); }\n.lab-find:hover { color: var(--ink); }\n.lab-find .glyph, .lab-search .glyph { width: 18px; height: 18px; flex: none; }\n.lab-pairs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 26px; }\n.hub .fold > summary small { color: var(--ink3); font-size: var(--fs-1); font-weight: 400; margin-left: auto; }\n.hub [data-setting] > .set-row { border-bottom: 1px solid var(--line); }\n.hub :is(.ratio, .ratio-top) small { color: var(--ink2); font-size: var(--fs-1); }\n.hub .quiet { white-space: nowrap; }\n.word-range { padding: 2px 0 12px; border-bottom: 1px solid var(--line); }\n.word-fields { display: grid; grid-template-columns: minmax(0,1fr) 40px minmax(0,1fr); gap: 4px; }\n.word-link { display: grid; place-items: center; padding: 0; color: var(--ink3); min-height: 42px; }\n.word-link svg { width: 24px; height: 24px; pointer-events: none; }\n.word-link[aria-pressed=\"true\"], .word-link:hover { color: var(--brass); }\n.word-link:focus-visible { outline: 1px solid var(--brass); outline-offset: -2px; }\n.word-range .word-budget { color: var(--ink3); font-size: var(--fs-1); }\n.word-fields label { display: flex; align-items: center; gap: 8px; padding: 0 10px; min-width: 0;\n  color: var(--ink2); font-size: var(--fs-1); border: 1px solid var(--line2); background: var(--surface); }\n.word-fields label:focus-within { border-color: var(--brass); }\n.word-fields span { flex: none; }\n.word-fields input { flex: 1; min-width: 0; width: 0; min-height: 42px; background: transparent;\n  padding: 0; font: 16px/1.5 var(--sans); font-variant-numeric: tabular-nums; text-align: right;\n  color: var(--ink); border: 0; outline: 0; }\n.word-range small { display: block; color: var(--ink2); font-size: var(--fs-1); line-height: 1.6; }\n.word-range #word-hint { margin: 9px 0 2px; }\n.word-range .word-error { color: var(--rose); }\n.word-actions { display: flex; align-items: center; gap: 0 14px; flex-wrap: wrap; }\n.word-actions small { margin-right: auto; color: var(--ink3); }\n@media (max-width: 400px) {\n  .word-fields { grid-template-columns: minmax(0,1fr) 32px minmax(0,1fr); gap: 0; }\n  .word-fields label span:last-child { display: none; }\n  .word-fields label { padding: 0 5px; gap: 3px; }\n  .word-actions { column-gap: 10px; }\n}\n.lab-result:hover { background: var(--raise); }\n.lab-search {display:flex;position:sticky;top:0;z-index:2;align-items:center;gap:10px;min-height:50px;padding:0 14px;border:1px solid var(--brass);\n  background:var(--surface);color:var(--brass);}\n.lab-search input {flex:1;min-width:0;border:none;color:var(--ink);background:transparent;font:16px/2 var(--sans);outline:none;}\n.lab-results {display:grid;grid-template-columns:1fr 1fr;gap:0 24px;margin-top:14px;}\n.lab-result {display:flex;justify-content:space-between;align-items:center;min-width:0;gap:8px;min-height:50px;\n  border-bottom:1px solid var(--line);text-align:left;color:var(--ink);}\n.lab-result b {font-weight:500;}\n.lab-result span {color:var(--ink3);font-size:var(--fs-1);white-space:nowrap;}\n.lab-located:focus {outline:2px solid var(--brass);outline-offset:3px;}\n\n@media (max-width: 720px) {\n  .hub .staff { overflow: auto hidden; }\n  .hub .staff-tab { flex: 1 0 60px; }\n  .lab-find { width: 44px; min-height: 44px; }\n  .lab-find span, .hub .fold > summary small { display: none; }\n  .lab-pairs, .lab-results { grid-template-columns: minmax(0, 1fr); }\n  .hub .quiet { min-height: 44px; }\n}\n@media (max-height: 510px) {\n  .hub .staff-tab { min-height: 44px; }\n  .hub .modal-foot { padding-block: 4px; }\n}";
root.appendChild(styleEl);

const grainRes = makeGrain();
let grainBlobUrl = grainRes.isBlob ? grainRes.url : '';
if (grainRes.url) host.style.setProperty('--grain', 'url("' + grainRes.url + '")');
applyTheme(host);

const dlg = D.createElement('dialog');
dlg.className = 'hub';
dlg.setAttribute('aria-label', 'Hemini 预设设置');
dlg.innerHTML =
  '<div class="dialogue">' +
    '<nav class="staff" aria-label="设置分区"></nav>' +
    '<header>' +
      '<div class="hd-title"><h2 id="hm-heading" tabindex="-1">叙事控制</h2><span class="hd-meta" id="hm-meta"></span></div>' +
      '<button type="button" class="lab-find" data-act="find" aria-label="查找设置">' + svgIcon('find') + '<span>查找设置</span></button>' +
      '<button type="button" class="close-btn" data-act="close" aria-label="关闭设置">×</button>' +
    '</header>' +
    '<main class="detail" id="hm-detail"></main>' +
    '<footer class="modal-foot" id="hm-foot"></footer>' +
  '</div>';

const confirmDlg = D.createElement('dialog');
confirmDlg.className = 'confirm-dlg';
confirmDlg.setAttribute('aria-label', '确认操作');

const tipEl = D.createElement('div');
tipEl.className = 'hm-tip';
tipEl.setAttribute('role', 'tooltip');
try { tipEl.setAttribute('popover', 'manual'); } catch { }
tipEl.hidden = true;

const toastEl = D.createElement('div');
toastEl.className = 'hm-toast';
toastEl.setAttribute('role', 'status');
toastEl.setAttribute('aria-live', 'polite');
try { toastEl.setAttribute('popover', 'manual'); } catch { }
toastEl.hidden = true;

root.append(dlg, confirmDlg, tipEl, toastEl);
D.body.appendChild(host);

const staffEl = root.querySelector('.staff');
const headingEl = root.getElementById('hm-heading');
const metaEl = root.getElementById('hm-meta');
const detailEl = root.getElementById('hm-detail');
const footEl = root.getElementById('hm-foot');

// ── 运行态（四类切分：saved / draft / ui / derived） ──
let env = null;
let saved = null;
let draft = null;
const ui = { tab: 'narrative', saving: false, folds: new Set(), find: false, lastEffort: 'auto' };
let disposed = false;
let toastTimer = null;
let confirmAction = null;

function setSafeTimeout(fn, ms) {
  if (typeof setTimeoutSafe === 'function') return setTimeoutSafe(fn, ms);
  return setTimeout(fn, ms);
}

function showToast(msg, isErr) {
  if (disposed) return;
  if (toastTimer) {
    try { clearTimeout(toastTimer); } catch { }
    toastTimer = null;
  }
  toastEl.textContent = String(msg || '');
  toastEl.classList.toggle('err', !!isErr);
  toastEl.hidden = false;
  try { if (toastEl.showPopover) toastEl.showPopover(); } catch { }
  toastEl.classList.add('show');
  toastTimer = setSafeTimeout(() => {
    toastEl.classList.remove('show');
    toastTimer = setSafeTimeout(() => {
      try { if (toastEl.hidePopover) toastEl.hidePopover(); } catch { }
      toastEl.hidden = true;
    }, 220);
  }, isErr ? 3600 : 2400);
}

function hideTip() {
  if (tipEl.hidden) return;
  try { if (tipEl.hidePopover) tipEl.hidePopover(); } catch { }
  tipEl.hidden = true;
}

function showTip(anchor) {
  const t = anchor.getAttribute('data-tip-t');
  const b = anchor.getAttribute('data-tip-b');
  if (!b) return;
  tipEl.innerHTML = (t ? '<strong>' + esc(t) + '</strong>' : '') + '<p>' + esc(b) + '</p>';
  tipEl.hidden = false;
  try { if (tipEl.showPopover) tipEl.showPopover(); } catch { }
  const r = anchor.getBoundingClientRect();
  const tr = tipEl.getBoundingClientRect();
  const pad = 12;
  let left = r.left + r.width / 2 - tr.width / 2;
  left = Math.max(pad, Math.min(W.innerWidth - tr.width - pad, left));
  let top = r.top - tr.height - 8;
  if (top < pad) top = Math.min(W.innerHeight - tr.height - pad, r.bottom + 8);
  tipEl.style.left = Math.round(left) + 'px';
  tipEl.style.top = Math.round(top) + 'px';
}

function teardown(byCleanup) {
  if (disposed) return;
  disposed = true;
  if (activeTeardown === closeSelf) {
    activeTeardown = null;
    activePanelRefresh = null;
    activePanelToast = null;
  }
  hideTip();
  if (toastTimer) { try { clearTimeout(toastTimer); } catch { } }
  try { if (confirmDlg.open) confirmDlg.close(); } catch { }
  try { if (dlg.open) dlg.close(); } catch { }
  try { host.remove(); } catch { }
  if (grainBlobUrl) {
    try { (W.URL || URL).revokeObjectURL(grainBlobUrl); } catch { }
    grainBlobUrl = '';
  }
  stateGuard.closedByCleanup = !!byCleanup && !!stateGuard.open;
  stateGuard.open = false;
  stateGuard.closedAt = Date.now();
  if (!byCleanup && prevFocus && typeof prevFocus.focus === 'function') {
    try { prevFocus.focus({ preventScroll: true }); } catch { }
  }
}

const closeSelf = byCleanup => teardown(byCleanup);
activeTeardown = closeSelf;
activePanelRefresh = () => { if (!disposed && env && saved && draft) renderAll({ keepScroll: true }); };
activePanelToast = (msg, isErr) => { if (!disposed) showToast(msg, !!isErr); };

function openConfirm(opts) {
  confirmAction = opts;
  confirmDlg.innerHTML =
    '<div class="dialogue">' +
      '<header><div class="hd-title"><h2>' + esc(opts.title) + '</h2></div>' +
      '<button type="button" class="close-btn" data-cact="cancel" aria-label="关闭确认">×</button></header>' +
      '<div class="detail"><p class="confirm-copy">' + opts.html + '</p></div>' +
      '<footer class="modal-foot">' +
        '<button type="button" class="plain" data-cact="cancel">' + esc(opts.cancelText || '取消') + '</button>' +
        (opts.midText ? '<button type="button" class="plain" data-cact="mid">' + esc(opts.midText) + '</button>' : '') +
        '<button type="button" class="' + (opts.danger ? 'plain grave' : 'primary') + '" data-cact="ok">' + esc(opts.okText || '确认') + '</button>' +
      '</footer>' +
    '</div>';
  if (!confirmDlg.open) confirmDlg.showModal();
  const focusBtn = confirmDlg.querySelector('[data-cact=ok]') || confirmDlg.querySelector('button');
  if (focusBtn) focusBtn.focus();
}

function closeConfirm() {
  confirmAction = null;
  try { if (confirmDlg.open) confirmDlg.close(); } catch { }
}

function requestClose() {
  if (!env || !saved || !draft) { teardown(false); return; }
  const diff = computeDiff(saved, draft, env);
  if (diff.count === 0 || !env.isHemini) { teardown(false); return; }
  openConfirm({
    title: '尚有未保存更改',
    html: '当前有 <b>' + diff.count + '</b> 项调整尚未应用。关闭后这些修改不会生效。',
    cancelText: '继续编辑',
    midText: '直接放弃',
    okText: '保存并关闭',
    danger: false,
    onMid: () => { closeConfirm(); teardown(false); },
    onOk: async () => {
      closeConfirm();
      const ok = await commitSave();
      if (ok) teardown(false);
    },
  });
}

// ── 渲染分区 ──
// 面板与存储解耦。普通选项写入草稿，协议与外观即时生效，另开的档案窗口自行保存。
const button = (action, label, locked = false, cls = 'quiet') =>
  '<button type="button" class="' + cls + '" data-act="' + esc(action) + '"' + (locked ? ' disabled' : '') + '>' + esc(label) + '</button>';
const section = (title, end = '') => '<h3 class="sec-lbl">' + esc(title) + end + '</h3>';
const note = s => '<p class="sec-note">' + esc(s) + '</p>';
const instant = '<span class="tag teal">即时</span>';
const item = (key, control, desc = hintOf(key), stack = false, extra = '') =>
  '<div class="set-row' + (stack ? ' stack-sm' : '') + '" data-setting="' + key + '">' +
    '<div class="set-copy"><span class="set-title"><b>' + esc(titleOf(key)) + '</b>' + extra + '</span>' +
    (desc ? '<small>' + esc(desc) + '</small>' : '') + '</div>' + control + '</div>';
const fold = (id, name, html, brief = '') =>
  '<details class="fold" data-fold="' + id + '"' + (ui.folds.has(id) ? ' open' : '') +
  '><summary><span>' + esc(name) + '</span>' + (brief ? '<small>' + esc(brief) + '</small>' : '') +
  '</summary><div class="fold-body">' + html + '</div></details>';
const setting = (id, key, lock, desc, extra) => item(key, toggleSwitch('prompt|' + id,
  !!draft.prompts[id], titleOf(key), lock), desc, false, extra);
function choices(action, key, items, current, locked, help = true) {
  const active = items.find(i => i.id === current);
  const controls = '<div class="seg-switch" role="radiogroup" aria-label="' + esc(titleOf(key)) + '">' +
    items.map(i => '<button class="seg-chip" type="button" role="radio" data-act="' + action + '|' + esc(i.id) +
      '" aria-checked="' + (current === i.id) + '" aria-pressed="' + (current === i.id) + '"' +
      (locked ? ' disabled' : '') + (active && i !== active ? ' tabindex="-1"' : '') + '>' + esc(i.label) + '</button>').join('') + '</div>';
  const desc = current === 'multi' || current === 'both' ? '有多项同时启用，选一项即可切换。' :
    (help ? active?.desc || hintOf(key) : '');
  return item(key, controls, desc, true);
}
const protocolPart = (page, locked) => externalProtocol?.renderSection(locked, page) || '';
function restoreEffort() {
  draft.prompts.hemini_cot_full_mode = false;
  if (env.canWriteParams && draft.params.reasoning_effort === 'min') draft.params.reasoning_effort = ui.lastEffort || 'auto';
}
function regexRow(id, lock) {
  const def = REGEX_DEFS.find(x => x.id.endsWith(id));
  if (!def || !env.regexAvailable) return '';
  return item(def.copy, toggleSwitch('regex|' + def.id, !!draft.regexes[def.id], def.label, lock || !env.canWriteRegex));
}
function renderBanner() {
  if (!env.isHemini) return '<div class="banner warn">请先切换到 Hemini 预设。</div>';
  if (env.kind === 'readonly') return '<div class="banner info">当前酒馆只能查看预设，仍可切换外观。</div>';
  return '';
}

// 原面板的方案卡片、黄铜刻尺和文风编号。选项说明取自同一份界面文案。
function ruler(key, items, value, lock) {
  const current = items.findIndex(i => i.id === value);
  const extra = items.length === 4 ? ' cols-4' : '';
  const span = ['数十秒至 3 分钟','几分钟至 15 分钟','几分钟至 30 分钟','数十分钟至数小时'];
  const stops = items.map((i,index) =>
    '<button type="button" class="ruler-stop" role="radio" aria-checked="' + (index === current) +
      '" data-act="' + key + '|' + esc(i.id) + '"' + (index !== Math.max(0,current) ? ' tabindex="-1"' : '') +
      (lock ? ' disabled' : '') + '><span class="stop-hd"><b>' + esc(i.label) + '</b>' +
      (i.copy === 'semi' || i.copy === 'normal' ? '<span class="tag brass">默认</span>' : '') +
      '</span>' + (key === 'pace' ? '<span class="stop-span">' + span[index] + '</span>' : '') +
      '<small>' + esc(i.desc) + '</small></button>').join('');
  const cursor = current < 0 ? '' : '<i class="ruler-cursor" style="--pos:' + ((current + 0.5) * 100 / items.length) + '%"></i>';
  return section(titleOf(key)) + '<div class="ruler-wrap" data-setting="' + key + '">' +
    '<div class="ruler-grid' + extra + '" role="radiogroup" aria-label="' + esc(titleOf(key)) + '">' + stops + '</div>' +
    '<div class="ruler-track' + extra + '" aria-hidden="true">' + cursor + '</div></div>' +
    (current < 0 ? note(value === 'multi' ? '已启用多个选项，重新选择可切换为单项。' : '当前未选择。') : '');
}
function renderNarrative(lock) {
  const p = draft.prompts;
  const cards = SCHEMES.map(s => {
    const active = isSchemeActive(p,s);
    return '<button type="button" class="scheme-card' + (s.key === 'intimate' ? ' rose' : '') + (active ? ' active' : '') +
      '" data-act="scheme|' + s.key + '" aria-pressed="' + active + '"' + (lock ? ' disabled' : '') + '>' +
      '<span class="scheme-head"><b>' + esc(s.label) + '</b>' +
      (s.key === 'recommended' ? '<span class="tag brass">默认</span>' :
        s.key === 'intimate' ? '<span class="tag rose">亲密 1 档</span>' : '') +
      '</span><small>' + esc(s.desc) + '</small></button>';
  }).join('');
  return section(titleOf('schemes')) +
    '<div class="scheme-grid" data-setting="schemes" role="group" aria-label="快捷组合">' + cards + '</div>' +
    ruler('agency',AGENCY_ITEMS,getAgency(p),lock) +
    ruler('pace',PACE_ITEMS,getPace(p),lock) +
    section('叙述方式') + choices('pov', 'pov', POV_MODES, getPovMode(p), lock) +
    setting('hemini_pov_dual','dual',lock) + setting('hemini_echo_player','echo',lock);
}
const wordCap = () => HeminiWords.ceiling(draft.params?.openai_max_tokens ?? adapter.getST()?.chatCompletionSettings?.openai_max_tokens);
const wordStatus = () => HeminiWords.inspect(draft.words,wordCap());
function resetWordDraft() {
  const values = HeminiWords.fields(), cap = wordCap();
  if (cap < Number(values.max)) {
    values.min = String(Math.max(1,Math.round(cap*Number(values.min)/Number(values.max))));
    values.max = String(cap);
  }
  return values;
}
function wordRange(lock) {
  const id = HeminiWords.id, on = !!draft.prompts[id];
  const cfg = externalProtocol?.getConfig();
  const settings = adapter.getST()?.chatCompletionSettings;
  const rule = settings?.prompts?.find?.(p => p?.identifier === id);
  const original = typeof rule?.content === 'string' && rule.injection_position !== 1 &&
    HeminiAdvanced.catalog(settings, { [id]:true }, '', new Set()).get(rule.content.trim()) === rule;
  const unavailable = !externalProtocol?.snapshot(true).connected || env.kind !== 'st' ?
    '当前环境沿用预设中的篇幅规则。' : !original ? '篇幅条目已手动修改，保留你写的规则。' :
    cfg.mode === 'off' ? '原生模式沿用预设原文。切到兼容或满血模式后可调节。' : '';
  const toggle = setting(id, 'words', lock, !on ? '开启后可指定每轮正文的字数范围。' :
    unavailable || '只对正文提出篇幅要求。慢速时优先保持剧情节奏，超出范围也会正常显示。');
  if (!on || unavailable) return toggle;
  const info = wordStatus();
  const linked = draft.words.gap != null;
  const actionName = linked ? '断开连接，分别调整上下限' : '连接上下限，锁定当前差值';
  const link = '<button class="word-link" type="button" data-act="wordLink" aria-pressed="' + linked +
    '" title="' + actionName + '" aria-label="' + actionName + '" aria-describedby="word-hint"' +
    (lock || (!linked && info.error) ? ' disabled' : '') + '>' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (linked ? '<path d="M10 8H7a4 4 0 0 0 0 8h3m4 0h3a4 4 0 0 0 0-8h-3M8 12h8"/>' :
      '<path d="M8 8H6a4 4 0 0 0 0 8h2m8 0h2a4 4 0 0 0 0-8h-2M10 4l1 3m3 10 1 3M14 4l-1 3m-3 10-1 3"/>') +
    '</svg></button>';
  const field = (key,label) => '<label><span>' + label + '</span><input type="text" inputmode="numeric" autocomplete="off" ' +
    'data-word="' + key + '" aria-label="正文' + label + '" aria-describedby="word-hint" value="' +
    esc(draft.words[key]) + '" aria-invalid="' + (!!info.error && info.field === key) + '"' +
    (lock ? ' disabled' : '') + '><span>字</span></label>';
  return toggle + '<div class="word-range"><div class="word-fields">' + field('min','下限') + link + field('max','上限') +
    '</div><small id="word-hint" role="status"' + (info.error ? ' class="word-error"' : '') + '>' + esc(info.hint) +
    '</small><small class="word-budget">按当前输出额度，最多可设 ' + wordCap().toLocaleString('zh-CN') +
    ' 字。实际篇幅会受模型和格式影响。</small><div class="word-actions"><small>保存在本机</small>' +
    (linked ? '<small>调整一端会带动另一端</small>' : button('wordSuggest','采用建议上限',lock || !info.suggested)) +
    button('wordReset','恢复默认',lock || !HeminiWords.changed(resetWordDraft(), draft.words)) + '</div></div>';
}
function validateWords() {
  const info = wordStatus();
  if (!info.error) return true;
  ui.tab = 'style'; ui.find = false;
  renderAll({ keepScroll:true });
  detailEl.querySelector('[data-word="' + info.field + '"]')?.focus();
  if (!detailEl.querySelector('[data-word]')) {
    draft.words = { ...saved.words };
    renderAll({ keepScroll:true });
    showToast('未启用自定义篇幅，已保留之前的字数。', true);
  }
  return false;
}
function renderStyle(lock) {
  const cur = getStyle(draft.prompts);
  return section('选择文风') + (cur === 'multi' ? note('已启用多套文风，重新选择可切换为单项。') : '') +
    '<div class="style-list" role="radiogroup" aria-label="文风">' +
      STYLE_ITEMS.map((s,i) => '<button type="button" role="radio" aria-checked="' + (cur === s.id) + '" data-setting="' + s.copy +
        '" class="style-row" data-act="style|' + s.id + '"' + (lock ? ' disabled' : '') + (cur !== s.id && !['none','multi'].includes(cur) ? ' tabindex="-1"' : '') +
        '><span class="style-no" aria-hidden="true">0' + (i+1) + '</span><span class="style-body"><span class="style-hd"><b>' +
          esc(s.label) + '</b>' + (!i ? '<span class="tag brass">默认</span>' : '') + '</span><p>' +
          esc(s.desc) + '</p></span><span class="style-mark" aria-hidden="true">' + svgIcon('check') + '</span></button>').join('') + '</div>' +
    section('写作细节') + wordRange(lock) +
    CRAFT_ITEMS.filter(i => i.id !== HeminiWords.id).map(i => setting(i.id, i.copy, lock)).join('');
}
function renderReader(lock) {
  const rx = lock || !env.canWriteRegex;
  const modes = [{ id:'auto', label:'跟随酒馆' }, { id:'light', label:'浅色' }, { id:'dark', label:'深色' }];
  const display = [{ id:'fold', label:'默认折叠' }, { id:'hide', label:'隐藏' }];
  return section('阅读外观', instant) + choices('theme', 'theme', modes, themeMode, false, false) +
    nativeReasoningView.row(lock) +
    section('正文和附加内容') + regexRow('014',lock) +
    item('clock', toggleSwitch('prompt|addon_scene_clock', !!draft.prompts.addon_scene_clock, titleOf('clock'), lock)) + setting('addon_guided_options', 'options', lock) +
    choices('mindmode','mind',MIND_MODES,getMindMode(draft.prompts),lock) +
    (env.regexAvailable ? choices('cotdisp', 'slateShow', display, getCotDisplay(draft.regexes), rx, false) +
      fold('rx', titleOf('formatExtras'), note(hintOf('historyOptions')) +
        ['016','003','018','013','005','019','015','017','009','010','011'].map(id => regexRow(id, lock)).join('')) :
      note('酒馆暂未提供预设正则，排版开关不可用。'));
}
function parameter(name, key, min, max, step, change, lock, unit) {
  const n = draft.params[name], pct = ((n - min) / (max - min) * 100).toFixed(2);
  const title = titleOf(key);
  const adjust = sign => '<button type="button" class="step-btn" data-act="step|' + name + '|' + sign * change +
    '" aria-label="' + (sign > 0 ? '增加' : '减少') + esc(title) + '"' + (lock ? ' disabled' : '') + '>' + (sign > 0 ? '+' : '−') + '</button>';
  return '<div class="ratio" data-setting="' + key + '"><div class="ratio-top"><span>' + esc(title) +
    ' <small>' + unit + '</small></span><span class="ratio-val">' + adjust(-1) + '<output data-out="' + name + '">' +
    (step < 1 ? n.toFixed(2) : n) + '</output>' + adjust(1) + '</span></div>' +
    '<input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + n +
    '" data-param="' + name + '" aria-label="' + esc(title) + '" style="--pct:' + pct + '%"' + (lock ? ' disabled' : '') +
    '><small>' + esc(hintOf(key)) + '</small></div>';
}
function renderEngine(lock) {
  const p = draft.prompts, readOnly = lock || !env.canWriteParams;
  const only = !!p.hemini_cot_full_mode || (env.canWriteParams && draft.params.reasoning_effort === 'min');
  const modes = ['自动','低','中','高','最高'].map((label,i) => ({ label, id:['auto','low','medium','high','max'][i] }));
  return protocolPart('engine',lock) + section('思维链与模型推理') +
    setting('hemini_slate_cot', 'slate', lock) +
    item('slateOnly', toggleSwitch('cotonly', only, titleOf('slateOnly'), lock), only ? '纯思维链已开。可选择任一模型强度退出。' : hintOf('slateOnly')) +
    choices('re', 'effort', modes, normEffort(draft.params.reasoning_effort), readOnly) +
    section('回复长度') + parameter('openai_max_tokens','limit',1024,8192,1,512,readOnly,'Token') +
    fold('parameters', titleOf('params'), parameter('temperature','temp',0,2,.01,.05,readOnly,'Temperature') +
      parameter('top_p','topP',0,1,.01,.01,readOnly,'Top P') + setting('hemini_dynamic_guard','startCue',lock),
      !env.canWriteParams ? '只读' : '温度 · Top P');
}
function renderMemory(lock) {
  const badge = summaryEngine.getBadge();
  const archive = item('manual',button('openSummary','管理档案',lock,'quiet'), '已归档 ' + badge.volumeCount + ' 卷 · 待归档 ' + badge.pendingCount + ' 条');
  return archive + protocolPart('memory',lock) +
    section('手动摘要') + setting('addon_story_summary','brief',lock) +
    (env.regexAvailable ? fold('history','旧消息的附加内容',['001','012','002'].map(id => regexRow(id, lock)).join('')) : '');
}
function renderTools(lock) {
  return protocolPart('tools',lock) + section('角色卡') + setting('addon_mvu_force','mvu',lock) + regexRow('004',lock) +
    section('使用与设置') +
    item('guide', button('openGuide','重看引导',false,'quiet'), '') +
    item('restore', button('askReset','恢复默认',lock,'quiet grave')) +
    (externalUpdater ? '<div data-setting="updates">' + externalUpdater.renderSection(lock) + '</div>' : '');
}

// 查询只匹配界面文案与常见叫法，不读取聊天或遥测数据。
const finderGroups = {
  narrative: 'schemes agency pace pov dual echo',
  style: 'style1 style2 style3 style4 style5 words dialogue natural persona',
  intimate: 'intBase intChoices intBdsm intPref',
  memory: 'manual long scenes clean semantic brief rx001 rx012 rx002',
  reader: 'theme native rx014 clock options mind slateShow rx016 rx003 rx018 rx013 rx005 rx019 rx015 rx017 rx009 rx010 rx011',
  engine: 'receipt formatRepair retry slate slateOnly effort limit temp topP startCue',
  tools: 'protocol toolBody toolForms toolContext forwardEffort toolHistory toolSession isolate context retrieval prefix world worldDelta stableCache pluginSplit deepWorld keepState depth hooks structured reconnect protocolReset mvu rx004 guide restore updates',
};
const aliases = {
  toolSession:'开场 对话 配对 历史 分层 同步 工具 PG Gemini Neon Helium',
  toolHistory:'对话 历史 配对 工具 实验 输入 PG Gemini',
  schemes:'推荐 组合 快捷 一键 直接 正文 均衡开局 自主扮演 直出正文 缓慢升温', agency:'抢话 防抢话 代写 控制 权限 主角 代笔 不代笔 轻度代笔 完整代笔', pace:'快进 速度 推进 慢速 换场 极慢 标准 快速',
  dual:'双视角 双线 平行 视点 切换 限知 重要角色', pov:'我 你 他 她 视角 第一人称 第二人称 第三人称', echo:'复读 重复 开场', intBase:'R18 底座 成人 亲密 档位',
  intChoices:'风格 一档 二档 三档 强度 慢火温存 强势征服 狂野极限', words:'字数 篇幅 长度 正文 上限 下限 范围 字数上限 字数下限 1700 2000 2400', native:'英文 思考中 隐藏 推理记录', limit:'字数 截断 长度 上限 token',
  manual:'失忆 总结 总结模型 自动归档 自动总结 归档 账本 笔记 忘记 副模型',
  toolBody:'函数调用 正文 工具 通道 PG Gemini Neon',toolForms:'开场 表单 精简 直出',toolContext:'世界书 工具 PG Gemini',forwardEffort:'思考 强度 档位 PG Gemini',updates:'自动更新 版本 升级 检查更新', clean:'历史 清理 省钱 正则', slateShow:'思维链 折叠 五栏 隐藏', rx014:'正文美化 字体',
  mvu:'变量 MVU 状态栏 状态更新 插图 立绘 图片 同步', temp:'温度 temperature', topP:'top_p top p', receipt:'诊断 原因 断流 缓存 用量 token 预览 导出',
  retry:'拒答 道歉 自动重试', reconnect:'断流 续写', prefix:'缓存 前移', context:'分级 人物 世界书', world:'世界书 后移',
  theme:'深色 浅色 夜间 皮肤', options:'行动 建议 选项', clock:'时间 地点 天气 日期', natural:'八股 套话', effort:'推理强度 思考',
};
function searchResults(query) {
  const words = String(query).toLowerCase().trim().split(/\s+/);
  const found = [];
  for (const [page, keys] of Object.entries(finderGroups)) {
    for (const k of keys.split(' ')) {
      if (!env.regexAvailable && (/^rx/.test(k) || k === 'slateShow')) continue;
      if (k === 'native' && !nativeReasoningView.available()) continue;
      if (k === 'updates' && !externalUpdater) continue;
      const text = [titleOf(page), titleOf(k), aliases[k], hintOf(k)].join(' ').toLowerCase();
      if (words.every(w => text.includes(w))) found.push({ page, k, first: words.every(w => titleOf(k).toLowerCase().includes(w)) });
    }
  }
  found.sort((a,b) => Number(b.first) - Number(a.first));
  return found.map(({page,k}) => '<button class="lab-result" data-act="jump|' + page + '|' + k +
    '" type="button"><b>' + esc(titleOf(k)) + '</b><span>' + esc(titleOf(page)) + ' ›</span></button>').join('') || note(hintOf('finder'));
}
function showFind() {
  ui.find = true;
  headingEl.textContent = '查找设置';
  detailEl.innerHTML = '<label class="lab-search">' + svgIcon('find') +
    '<input type="search" aria-label="查找设置" placeholder="' + esc(titleOf('finder')) + '" maxlength="60" autocomplete="off" data-find></label>' +
    '<div class="lab-results" aria-live="polite">' + searchResults('') + '</div>';
  detailEl.scrollTop = 0;
  detailEl.querySelector('input[data-find]')?.focus();
}
function jump(page, key) {
  ui.find = false;
  ui.tab = page;
  renderAll();
  let hit = detailEl.querySelector('[data-setting="' + key + '"]');
  if (!hit && page === 'tools') {
    const blocked = key === 'retrieval' && externalProtocol?.getConfig().mode === 'full';
    hit = detailEl.querySelector('[data-setting="' + (blocked ? 'context' : 'protocol') + '"]');
    if (hit) showToast(blocked ? '需先开启「动态角色资料」。' : '需先将消息整理切换为「满血」。', false);
  }
  if (!hit) return;
  const fold = hit.closest('details');
  if (fold) { fold.open = true; ui.folds.add(fold.dataset.fold); }
  hit.scrollIntoView({ block: 'center', behavior: 'instant' });
  hit.classList.add('lab-located');
  hit.setAttribute('tabindex','-1');
  hit.focus({ preventScroll: true });
}
function buildSummaryText() {
  const p = draft.prompts;
  const values = [AGENCY_ITEMS.find(x => x.id === getAgency(p))?.label,
    PACE_ITEMS.find(x => x.id === getPace(p))?.label, STYLE_ITEMS.find(x => x.id === getStyle(p))?.label];
  if (p.hemini_cot_full_mode) values.push('纯思维链');
  if (getR18Level(p) !== 0) values.push('亲密 ' + r18Label(getR18Level(p)));
  return values.filter(Boolean).join(' · ');
}
const renderers = {
  narrative: renderNarrative, style: renderStyle, intimate: lock => renderIntimate(lock, draft),
  memory: renderMemory, reader: renderReader, engine: renderEngine, tools: renderTools,
};
function renderFooter(diff, locked) {
  const canSave = !locked && diff.count > 0;
  footEl.innerHTML = '<div class="foot-summary">' +
    '<span class="tag' + (diff.count ? ' brass' : '') + '" role="status">' +
    (diff.count ? diff.count + ' 项待保存' : (env.kind === 'readonly' ? '只读' : '已同步')) + '</span>' +
    '<span class="foot-text">' + esc(buildSummaryText()) + '</span></div><div class="foot-acts">' +
    (diff.count && !ui.saving ? button('discard','放弃',false,'bare-sm') : '') +
    button('save', ui.saving ? '正在保存…' : diff.count ? '保存并应用' : '无改动', !canSave, 'primary') + '</div>';
}
function renderAll(opts = {}) {
  if (disposed || !env || !saved || !draft) return;
  const keep = opts.keepScroll;
  const scroll = keep ? detailEl.scrollTop : 0;
  const hadFocus = root.activeElement?.dataset?.act;
  const input = keep && root.activeElement?.dataset?.word ? root.activeElement : null;
  const diff = computeDiff(saved, draft, env);
  const locked = !env.isHemini || !env.canWritePrompts || ui.saving;
  const tab = TABS.find(t => t.key === ui.tab) || TABS[0];
  staffEl.innerHTML =
    '<div class="staff-top" aria-hidden="true">' + svgIcon('emblem', 'emblem') + '</div>' +
    TABS.map(t => {
      const active = t.key === tab.key;
      const changed = diff.dirtyTabs.has(t.key);
      const update = t.key === 'tools' && externalUpdater?.hasUpdate?.();
      const intimate = t.key === 'intimate' && hasAnyR18(draft.prompts);
      return '<button type="button" class="staff-tab' + (active ? ' active' : '') + '" data-act="tab|' + t.key +
        '" aria-current="' + (active ? 'page' : 'false') + '">' + svgIcon(t.icon) + '<span>' + esc(t.label) + '</span>' +
        (update ? '<i class="staff-dot teal" aria-hidden="true"></i>' : changed || intimate ? '<i class="staff-dot' + (intimate && !changed ? ' rose' : '') + '" aria-hidden="true"></i>' : '') + '</button>';
    }).join('');
  if (!ui.find) {
    headingEl.textContent = tab.title;
    const count = MANAGED_PROMPTS.filter(id => draft.prompts[id]).length;
    metaEl.innerHTML = esc(env.presetName || 'Hemini') + ' · 已开 <b>' + count + '</b> 项 · ' + esc(env.scopeLabel);
    dlg.setAttribute('data-page', tab.key);
    let content = renderBanner();
    try { content += renderers[tab.key](locked); }
    catch (err) {
      console.warn('Hemini', tab.key, err?.name);
      content += '<div class="banner warn">这一页暂时打不开，其他分区仍可使用。</div>';
    }
    detailEl.innerHTML = content;
    for (const d of detailEl.querySelectorAll('details[data-fold]')) {
      if (ui.folds.has(d.dataset.fold)) d.open = true;
    }
    detailEl.scrollTop = scroll;
  }
  renderFooter(diff, locked);
  if (input && !opts.focusAct && !ui.saving) {
    const field = detailEl.querySelector('[data-word="' + input.dataset.word + '"]');
    field?.focus({ preventScroll:true });
    field?.setSelectionRange(input.selectionStart,input.selectionEnd);
  }
  const focusAct = opts.focusAct || (keep && hadFocus);
  if (focusAct) {
    const target = [...root.querySelectorAll('[data-act]')].find(el => el.dataset.act === focusAct);
    if (target && !target.disabled) target.focus({ preventScroll: true });
  }
  hideTip();
}

async function commitSave() {
  if (!env || !saved || !draft || ui.saving) return false;
  const diff = computeDiff(saved, draft, env);
  if (diff.count === 0) return true;
  if (diff.wordsChanged && !validateWords()) return false;
  ui.saving = true;
  renderAll({ keepScroll: true });
  try {
    const hasPresetDiff = Object.keys(diff.prompts).length || Object.keys(diff.params).length || Object.keys(diff.regexes).length;
    const res = hasPresetDiff ? await adapter.save(env, diff.prompts, diff.params, diff.regexes) : { note: '已保存偏好设置' };
    if (Object.keys(diff.regexes).length) nativeReasoningView.sync();
    if (diff.wordsChanged) {
      const updated = externalProtocol.setConfig(wordStatus().patch);
      draft.words = HeminiWords.fields(updated);
    }
    if (diff.bdsmPrefChanged) {
      writeBdsmPref(draft.bdsmPref);
    }
    saved = {
      prompts: { ...draft.prompts },
      params: { ...draft.params },
      regexes: { ...draft.regexes },
      bdsmPref: draft.bdsmPref,
      words: { ...draft.words },
    };
    ui.saving = false;
    renderAll({ keepScroll: true });
    showToast((res && res.note) || '已保存', false);
    try { /* mobile toolbar */ } catch { }
    return true;
  } catch (err) {
    ui.saving = false;
    renderAll({ keepScroll: true });
    showToast('保存失败：' + String((err && err.message) || err || '未知错误'), true);
    return false;
  }
}

function handleAction(act) {
  if (!act || !draft || !env) return;
  const parts = act.split('|');
  const cmd = parts[0];
  const arg = parts[1];
  const arg2 = parts[2];
  const p = draft.prompts;
  const keep = () => renderAll({ keepScroll: true, focusAct: act });

  if (cmd === 'close') { requestClose(); return; }
  if (cmd === 'find') {
    if (ui.find) { ui.find = false; renderAll({ focusAct: 'find' }); }
    else showFind();
    return;
  }
  if (cmd === 'jump' && TABS.some(t => t.key === arg)) { jump(arg, arg2); return; }
  if (cmd === 'tab' && TABS.some(t => t.key === arg)) {
    if (ui.tab !== arg || ui.find) {
      ui.find = false;
      ui.tab = arg;
      renderAll({ keepScroll: false });
      headingEl.focus({ preventScroll: true });
    }
    return;
  }
  if (cmd === 'theme' && (arg === 'auto' || arg === 'dark' || arg === 'light')) {
    themeMode = arg;
    try { W.localStorage.setItem(THEME_KEY, themeMode); } catch { }
    applyTheme(host);
    keep();
    return;
  }
  if (cmd === 'hideNativeReasoning') {
    if (env.isHemini && !ui.saving) { nativeReasoningView.toggle(); keep(); }
    return;
  }
  if (cmd === 'protocol' && externalProtocol) {
    if (env.isHemini && !ui.saving) {
      externalProtocol.action(arg, arg2);
      if (arg !== 'open') keep();
    }
    return;
  }
  if (cmd === 'openSummary') {
    try { summaryEngine && summaryEngine.openModal(); } catch { }
    return;
  }
  if (cmd === 'openGuide') {
    try { typeof externalGuideLauncher === 'function' && externalGuideLauncher(); } catch { }
    return;
  }
  if (cmd === 'toggleAutoUpdate' && externalUpdater && typeof externalUpdater.setAutoUpdate === 'function') {
    const next = externalUpdater.setAutoUpdate(!externalUpdater.readAutoUpdate());
    showToast(next ? '已开启后台自动静默更新' : '已关闭自动更新，可随时手动检查', false);
    return;
  }
  if (cmd === 'checkUpdate' && externalUpdater && typeof externalUpdater.checkNow === 'function') {
    externalUpdater.checkNow();
    return;
  }
  if (cmd === 'applyUpdate' && externalUpdater && typeof externalUpdater.applyNow === 'function') {
    if (!env.isHemini || !env.canWritePrompts || ui.saving) return;
    externalUpdater.applyNow();
    return;
  }
  if (!env.isHemini || !env.canWritePrompts || ui.saving) return;

  if (cmd === 'prompt' && Object.prototype.hasOwnProperty.call(DEFAULT_PROMPTS, arg)) {
    p[arg] = !p[arg];
    if (arg === HeminiWords.id && !p[arg] && wordStatus().error)
      draft.words = { ...saved.words };
    if (arg === 'hemini_slate_cot' && !p[arg]) restoreEffort();
    keep();
    return;
  }
  if (cmd === 're' && env.canWriteParams && ['auto', 'low', 'medium', 'high', 'max'].includes(arg)) {
    draft.params.reasoning_effort = arg;
    draft.params.show_thoughts = false;
    ui.lastEffort = arg;
    if (p.hemini_cot_full_mode) p.hemini_cot_full_mode = false;
    keep();
    return;
  }
  if (cmd === 'cotonly') {
    const isOn = !!p.hemini_cot_full_mode || (env.canWriteParams && draft.params.reasoning_effort === 'min');
    if (!isOn) {
      if (env.canWriteParams && draft.params.reasoning_effort && draft.params.reasoning_effort !== 'min') {
        ui.lastEffort = draft.params.reasoning_effort;
      }
      p.hemini_slate_cot = true;
      p.hemini_cot_full_mode = true;
      if (env.canWriteParams) {
        draft.params.reasoning_effort = 'min';
        draft.params.show_thoughts = false;
      }
    } else {
      p.hemini_cot_full_mode = false;
      if (env.canWriteParams && draft.params.reasoning_effort === 'min') {
        draft.params.reasoning_effort = ui.lastEffort || 'auto';
        draft.params.show_thoughts = false;
      }
    }
    keep();
    return;
  }
  if (cmd === 'agency') {
    for (const item of AGENCY_ITEMS) p[item.id] = (item.id === arg);
    keep();
    return;
  }
  if (cmd === 'pace') {
    for (const item of PACE_ITEMS) p[item.id] = (item.id === arg);
    keep();
    return;
  }
  if (cmd === 'pov') {
    p.hemini_pov_first = (arg === 'first');
    p.hemini_pov_second = (arg === 'second');
    p.hemini_pov_third = (arg === 'third');
    keep();
    return;
  }
  if (cmd === 'style') {
    for (const item of STYLE_ITEMS) p[item.id] = (item.id === arg);
    keep();
    return;
  }
  if (cmd === 'r18lv') {
    const lv = Number(arg);
    applyR18Level(p, lv, !!draft.bdsmPref);
    keep();
    return;
  }
  if (cmd === 'r18bdsm') {
    draft.bdsmPref = !draft.bdsmPref;
    keep();
    return;
  }
  if (cmd === 'scheme') {
    const sc = SCHEMES.find(x => x.key === arg);
    if (sc) {
      Object.assign(p, sc.patch);
      if (!p.hemini_slate_cot) restoreEffort();
      keep();
      showToast('已选「' + sc.label + '」，保存后生效。', false);
    }
    return;
  }
  if (cmd === 'regex' && env.canWriteRegex) {
    draft.regexes[arg] = !draft.regexes[arg];
    keep();
    return;
  }
  if (cmd === 'mindmode') {
    p.hemini_mind_end = (arg === 'end');
    p.hemini_mind_inline = (arg === 'inline');
    p.hemini_mind_veil = (arg === 'veil');
    keep();
    return;
  }
  if (cmd === 'cotdisp' && env.canWriteRegex) {
    draft.regexes[RX_COT_FOLD] = (arg === 'fold');
    draft.regexes[RX_COT_HIDE] = (arg === 'hide');
    keep();
    return;
  }
  if (cmd === 'step' && env.canWriteParams) {
    const delta = Number(arg2);
    if (arg === 'temperature') draft.params.temperature = clampNum(draft.params.temperature + delta, 0, 2, 0.05, 2);
    else if (arg === 'top_p') draft.params.top_p = clampNum(draft.params.top_p + delta, 0, 1, 0.01, 2);
    else if (arg === 'openai_max_tokens') draft.params.openai_max_tokens = Math.min(8192, Math.max(1024, Math.round(draft.params.openai_max_tokens + delta)));
    keep();
    return;
  }
  if (cmd === 'wordLink') {
    const { patch } = wordStatus();
    if (draft.words.gap != null) draft.words.gap = null;
    else if (patch) draft.words.gap = patch.wordMax-patch.wordMin;
    keep();
    return;
  }
  if (cmd === 'wordSuggest' || cmd === 'wordReset') {
    const { suggested } = wordStatus();
    if (cmd === 'wordReset') draft.words = resetWordDraft();
    else if (suggested) draft.words.max = String(suggested);
    keep();
    return;
  }
  if (cmd === 'discard') {
    draft = {
      prompts: { ...saved.prompts },
      params: { ...saved.params },
      regexes: { ...saved.regexes },
      bdsmPref: saved.bdsmPref,
      words: { ...saved.words },
    };
    renderAll({ keepScroll: true });
    showToast('已放弃未保存更改', false);
    return;
  }
  if (cmd === 'save') { commitSave(); return; }
  if (cmd === 'askReset') {
    openConfirm({
      title: titleOf('preferences'),
      html: esc(hintOf('preferences')),
      cancelText: '取消',
      okText: '确认恢复',
      danger: true,
      onOk: async () => {
        closeConfirm();
        draft.prompts = { ...DEFAULT_PROMPTS };
        draft.bdsmPref = false;
        draft.words = HeminiWords.fields();
        if (env.canWriteParams) draft.params = { ...DEFAULT_PARAMS };
        if (env.canWriteRegex) {
          for (const def of REGEX_DEFS) draft.regexes[def.id] = def.defaultOn;
        }
        renderAll({ keepScroll: true });
        await commitSave();
      },
    });
  }
}

// ── 事件绑定 ──
root.addEventListener('pointerdown', () => host.setAttribute('data-input', 'pointer'), true);
root.addEventListener('keydown', e => {
  if (e.key === 'Tab' || e.key.startsWith('Arrow') || e.key === 'Enter' || e.key === ' ') {
    host.removeAttribute('data-input');
  }
}, true);

dlg.addEventListener('click', e => {
  if (e.target === dlg) { requestClose(); return; }
  const btn = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
  if (btn && !btn.disabled) {
    handleAction(btn.getAttribute('data-act'));
    return;
  }
  const tipAnchor = e.target && e.target.closest ? e.target.closest('[data-tip-b]') : null;
  if (tipAnchor) {
    if (!tipEl.hidden) hideTip();
    else showTip(tipAnchor);
    return;
  }
  hideTip();
});

dlg.addEventListener('cancel', e => {
  e.preventDefault();
  if (ui.find) { handleAction('find'); return; }
  requestClose();
});

dlg.addEventListener('toggle', e => {
  const f = e.target && e.target.getAttribute ? e.target.getAttribute('data-fold') : '';
  if (f && e.target.isConnected) {
    if (e.target.open) ui.folds.add(f);
    else ui.folds.delete(f);
  }
}, true);

dlg.addEventListener('input', e => {
  const el = e.target;
  const field = el?.dataset?.word;
  if ((field === 'min' || field === 'max') && draft && env?.isHemini && env.canWritePrompts && !ui.saving) {
    HeminiWords.edit(draft.words, field, el.value, wordCap());
    if (draft.words.gap != null) {
      const key = field === 'min' ? 'max' : 'min';
      detailEl.querySelector('[data-word="' + key + '"]').value = draft.words[key];
    }
    const info = wordStatus();
    const hint = detailEl.querySelector('#word-hint');
    hint.textContent = info.hint;
    hint.classList.toggle('word-error', !!info.error);
    for (const input of detailEl.querySelectorAll('[data-word]'))
      input.setAttribute('aria-invalid', String(!!info.error && input.dataset.word === info.field));
    const suggest = detailEl.querySelector('[data-act="wordSuggest"]');
    if (suggest) suggest.disabled = !info.suggested;
    detailEl.querySelector('[data-act="wordLink"]').disabled = draft.words.gap == null && !!info.error;
    detailEl.querySelector('[data-act="wordReset"]').disabled = !HeminiWords.changed(resetWordDraft(), draft.words);
    const diff = computeDiff(saved,draft,env);
    renderFooter(diff,false);
    const tab = staffEl.querySelector('[data-act="tab|style"]');
    if (tab && diff.dirtyTabs.has('style') !== !!tab.querySelector('.staff-dot')) {
      if (diff.dirtyTabs.has('style')) tab.insertAdjacentHTML('beforeend','<i class="staff-dot" aria-hidden="true"></i>');
      else tab.querySelector('.staff-dot')?.remove();
    }
    return;
  }
  if (el?.matches?.('[data-find]')) {
    detailEl.querySelector('.lab-results').innerHTML = searchResults(el.value);
    return;
  }
  if (!el || !el.matches || !el.matches('input[type=range][data-param]') || !env || !env.canWriteParams) return;
  const key = el.getAttribute('data-param');
  let val = Number(el.value);
  let pct = '0%';
  let text = '';
  if (key === 'temperature') {
    val = clampNum(val, 0, 2, 0.01, 2);
    pct = (val / 2 * 100).toFixed(1) + '%';
    text = val.toFixed(2);
  } else if (key === 'top_p') {
    val = clampNum(val, 0, 1, 0.01, 2);
    pct = (val / 1 * 100).toFixed(1) + '%';
    text = val.toFixed(2);
  } else if (key === 'openai_max_tokens') {
    val = Number(val) >= 7936 ? 8192 : clampNum(val, 1024, 8192, 512, 0);
    pct = ((val - 1024) / (8192 - 1024) * 100).toFixed(1) + '%';
    text = String(val);
  } else return;
  draft.params[key] = val;
  el.style.setProperty('--pct', pct);
  const out = detailEl.querySelector('output[data-out="' + key + '"]');
  if (out) out.textContent = text;
  // 仅更新底栏与左侧未保存标记，避免拖动时重建滑条失焦
  const diff = computeDiff(saved, draft, env);
  const canSave = env.isHemini && env.canWritePrompts && diff.count > 0 && !ui.saving;
  const saveBtn = footEl.querySelector('[data-act=save]');
  if (saveBtn) {
    saveBtn.disabled = !canSave;
    saveBtn.textContent = diff.count > 0 ? '保存并应用' : '无改动';
  }
  const badge = footEl.querySelector('.foot-summary .tag');
  if (badge) {
    badge.className = 'tag' + (diff.count > 0 ? ' brass' : '');
    badge.textContent = diff.count > 0 ? (diff.count + ' 项待保存') : '已同步';
  }
});

dlg.addEventListener('change', e => {
  const el = e.target;
  if (el && el.matches && el.matches('input[type=range][data-param]')) {
    renderAll({ keepScroll: true });
  }
});

dlg.addEventListener('pointerover', e => {
  const a = e.target && e.target.closest ? e.target.closest('[data-tip-b]') : null;
  if (a) showTip(a);
});
dlg.addEventListener('pointerout', e => {
  const a = e.target && e.target.closest ? e.target.closest('[data-tip-b]') : null;
  if (a) hideTip();
});
dlg.addEventListener('focusin', e => {
  const a = e.target && e.target.closest ? e.target.closest('[data-tip-b]') : null;
  if (a) showTip(a);
});
dlg.addEventListener('focusout', e => {
  const key = e.target?.dataset?.word;
  if ((key === 'min' || key === 'max') && draft && e.target.isConnected) {
    const valid = wordStatus().patch;
    if (valid) e.target.value = draft.words[key] = HeminiWords.fields(valid)[key];
  }
  const a = e.target && e.target.closest ? e.target.closest('[data-tip-b]') : null;
  if (a) hideTip();
});
detailEl.addEventListener('scroll', hideTip, { passive: true });

dlg.addEventListener('keydown', e => {
  if ((e.key === '/' && !e.target.matches('input,textarea')) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault(); if (!ui.find) showFind(); return;
  }
  if (e.key === 'Enter' && e.target.matches('[data-find]') && !e.isComposing) {
    e.preventDefault(); detailEl.querySelector('.lab-result')?.click(); return;
  }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  const grp = e.target && e.target.closest ? e.target.closest('[role=radiogroup]') : null;
  if (!grp) return;
  const items = Array.from(grp.querySelectorAll('[role=radio]:not(:disabled)'));
  const idx = items.indexOf(e.target);
  if (idx < 0 || items.length < 2) return;
  e.preventDefault();
  const dir = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1;
  const next = items[(idx + dir + items.length) % items.length];
  next.focus();
  next.click();
});

confirmDlg.addEventListener('click', e => {
  if (e.target === confirmDlg) { closeConfirm(); return; }
  const btn = e.target && e.target.closest ? e.target.closest('[data-cact]') : null;
  if (!btn || !confirmAction) return;
  const act = btn.getAttribute('data-cact');
  const cur = confirmAction;
  if (act === 'cancel') closeConfirm();
  else if (act === 'mid' && cur.onMid) cur.onMid();
  else if (act === 'ok' && cur.onOk) cur.onOk();
});
confirmDlg.addEventListener('cancel', e => {
  e.preventDefault();
  closeConfirm();
});

// ── 加载状态并打开 ──
detailEl.innerHTML = '<p class="sec-note">正在读取当前预设配置…</p>';
dlg.showModal();
watchHeminiScroll(dlg);
stateGuard.open = true;
headingEl.focus({ preventScroll: true });

try {
  env = await adapter.load();
  if (disposed) return;
  const initBdsm = readBdsmPref();
  saved = {
    prompts: { ...env.prompts },
    params: { ...env.params },
    regexes: { ...env.regexes },
    bdsmPref: initBdsm,
  };
  draft = {
    prompts: { ...env.prompts },
    params: { ...env.params },
    regexes: { ...env.regexes },
    bdsmPref: initBdsm,
  };
  saved.words = HeminiWords.fields(externalProtocol?.getConfig());
  draft.words = { ...saved.words };
  renderAll({ keepScroll: false });
} catch (err) {
  if (disposed) return;
  detailEl.innerHTML = '<div class="banner warn">读取预设失败。<small>' + esc((err && err.message) || err || '未知错误') + '</small></div>';
  footEl.innerHTML = '<div class="foot-summary"></div><div class="foot-acts"><button type="button" class="plain" data-act="close">关闭</button></div>';
}
} // end openPanel

function togglePanel() {
  if (activeTeardown) {
    try { activeTeardown(false); } catch { }
    return;
  }
  const stale = D.getElementById(HOST_ID);
  if (stale) {
    try { stale.remove(); } catch { }
    stateGuard.open = false;
    stateGuard.closedAt = Date.now();
    return;
  }
  openPanel();
}

// ── 酒馆助手（JS-Slash-Runner）预设脚本入口挂载：正文底栏齿轮 + 魔法棒扩展菜单 + /hemini ──
const cleanupFns = [];
let runtimeDisposed = false;

function disposeRuntime() {
  if (runtimeDisposed) return;
  runtimeDisposed = true;
  if (activeTeardown) {
    try { activeTeardown(true); } catch { }
  }
  while (cleanupFns.length) {
    const fn = cleanupFns.pop();
    try { fn(); } catch { }
  }
  try {
    const el = D.getElementById(MENU_ITEM_ID);
    if (el) el.remove();
  } catch { }
  try {
    if (W[RUNTIME_KEY] === runtimeHandle) delete W[RUNTIME_KEY];
  } catch { }
}

const runtimeHandle = {
  version: PANEL_VER,
  back: () => {
    if (D.getElementById('hemini-guide-host')) guide.close('dispose');
    else if (D.getElementById(SUMMARY_HOST_ID)) summaryEngine.closeModal();
    else if (D.getElementById('hemini-models-host')) protocolEngine.closeModels();
    else if (D.getElementById('hemini-protocol-host')) protocolEngine.close();
    else if (activeTeardown) activeTeardown(false);
    else return false;
    return true;
  },
  toggle: togglePanel,
  open: openPanel,
  close: () => { if (activeTeardown) try { activeTeardown(false); } catch { } },
  openSummary: () => summaryEngine.openModal(),
  closeSummary: () => summaryEngine.closeModal(),
  getSummaryConfig: () => summaryEngine.readCfg(),
  setSummaryConfig: patch => summaryEngine.updateCfg(patch),
  listSummaryProfiles: () => summaryEngine.listProfiles(),
  syncQuickBar: () => quickBar.sync(),
  registerGuideLauncher: fn => { externalGuideLauncher = typeof fn === 'function' ? fn : null; },
  registerUpdater: u => { externalUpdater = u || null; },
  getUpdater: () => externalUpdater,
  registerProtocol: p => { externalProtocol = p || null; },
  getProtocol: () => externalProtocol,
  getSummaryEngine: () => summaryEngine,
  dispose: disposeRuntime,
};
W[RUNTIME_KEY] = runtimeHandle;

// ── 剧情总结与防遗忘档案引擎（纯酒馆助手预设脚本 · chatMetadata 分档隔离 · is_system 真隐藏 · 双轨防失忆） ──
const WINDOW_CSS = CSS + "/* Hemini 潮痕 v3 · 对照 Astra 2.1 定稿，接在现有设置面板 CSS 之后，所有主题、排印、按钮、票根和动效从同一处取得。\n * 诊断是一张回执，纸纹底、黄铜线、0.18s、只用一把开头相似度刻尺。\n * 剧情档案是可填写的分卷册，纸纹底、黄铜线、0.18s、沿用分卷编号。 */\ndialog.hm-sheet {\n  --k: var(--brass);\n  width: min(660px, 94vw);\n  max-height: min(86vh, 760px);\n  max-height: min(86dvh, 760px);\n  height: fit-content;\n}\n.hm-sheet .dialogue { flex: 1 1 auto; }\n.hm-sheet .dialogue > header::after { left: 12px; }\n.hm-sheet .detail { overflow-wrap: anywhere; }\n.hm-sheet .set-copy { overflow-wrap: anywhere; }\n.hm-sheet .set-row:last-child { padding-bottom: 0; }\n.hm-sheet .sec-lbl { margin-top: 20px; }\n.hm-sheet .sec-lbl:first-child { margin-top: 0; }\n.hm-sheet .sec-note:last-child { margin-bottom: 0; }\n.hm-sheet .foot-note { margin-top: 14px; }\n.hm-sheet .quiet { white-space: nowrap; }\n.hm-sheet .seg-chip { white-space: nowrap; }\n.p-tabs { display: flex; flex: none; padding: 0 26px; gap: 24px; border-bottom: 1px solid var(--line); }\n.p-tabs button {\n  font: 500 var(--fs-3)/1.4 var(--serif);\n  letter-spacing: var(--tr-2);\n  color: var(--ink2);\n  min-height: 48px;\n}\n.p-tabs button:hover { color: var(--ink); }\n.p-tabs button[aria-pressed=true] {\n  color: var(--ink);\n  font-weight: 700;\n  box-shadow: inset 0 -2px var(--k);\n}\n.p-status { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; }\n.p-status h3 { font: 600 var(--fs-5)/1.4 var(--serif); letter-spacing: var(--tr-1); }\n.p-status + .sec-note { margin: 6px 0 0; }\n.p-caption { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 16px; color: var(--ink2); font-size: var(--fs-1); }\n.p-caption > span { white-space: nowrap; }\n.p-caption b { font: 500 var(--fs-2)/1 var(--num-s); color: var(--ink); }\n.p-scale { display: grid; grid-template-columns: 100px minmax(0, 1fr); gap: 18px; align-items: center; margin: 4px 0 12px; }\n.p-scale strong { color: var(--k); font: 500 var(--fs-6)/1.3 var(--num); letter-spacing: 0; font-variant-numeric: tabular-nums lining-nums; }\n.p-scale small { margin-left: 3px; color: var(--k); font-family: var(--num-s); }\n.p-scale svg { width: 100%; height: 22px; display: block; }\n.p-meter { height: 9px; display: flex; gap: 2px; margin: 4px 0 10px; }\n.p-meter i { min-width: 2px; }\n.p-legend { display: flex; flex-wrap: wrap; column-gap: 17px; row-gap: 4px; font-size: var(--fs-1); color: var(--ink2); }\n.p-legend span { display: inline-flex; align-items: center; gap: 6px; }\n.p-legend i { width: 8px; height: 8px; }\n.p-legend b { color: var(--ink); font-variant-numeric: tabular-nums; font-weight: 500; }\n.p-preset { background: var(--brass); }\n.p-history { background: var(--teal); }\n.p-memory { background: var(--rose); }\n.p-lore { background: var(--ink3); }\n.p-card { background: color-mix(in srgb, var(--ink) 55%, #8496ed); }\n.p-turn { background: var(--ink); }\n.p-other { background: var(--line3); }\n.p-row {\n  display: grid;\n  grid-template-columns: minmax(78px, auto) minmax(0, 1fr);\n  gap: 12px;\n  align-items: baseline;\n  color: var(--ink2);\n  border-bottom: 1px solid var(--line);\n  padding: 9px 0;\n  font-size: var(--fs-2);\n}\n.p-row:last-child { border-bottom: 0; }\n.p-row span:first-child { color: var(--ink3); }\n.p-row b { font: 500 var(--fs-3)/1.4 var(--num-s); color: var(--ink); }\n.p-row p { text-align: right; color: var(--ink); }\n.p-row + .sec-note, .p-caption + .sec-note { margin: 10px 0 0; }\n.p-messages .p-row { grid-template-columns: 36px minmax(0,1fr) auto; font-size: var(--fs-1); }\n.p-messages .p-row b { color: var(--k); }\n.p-messages .p-row p { text-align: left; }\n.p-messages .p-row small { color: var(--ink3); }\n.p-live { font-size: var(--fs-1); color: var(--teal); }\n.p-note { color: var(--ink2); font-size: var(--fs-1); margin: 9px 0; }\n.p-note + .p-note { margin-top: 0; }\n.p-data { white-space: pre-wrap; word-break: break-word; margin: 12px 0; padding: 12px; background: var(--sunk); color: var(--ink2); font: var(--fs-1)/1.65 monospace; }\n.p-data:empty { display: none; }\n.p-foot { flex-wrap: wrap; }\n.p-foot:empty { display: none; }\n.p-foot .foot-summary { flex: 0 1 auto; }\n.p-foot .seg-chip { padding: 5px 12px; font-size: var(--fs-1); }\n.p-foot .quiet { margin-left: auto; }\n.p-foot .p-meta { color: var(--ink3); font-size: var(--fs-1); }\n.p-caption .tag { margin-right: 6px; }\n\n/* 档案 */\ndialog.hm-archive { width: min(760px, 94vw); height: min(86dvh, 700px); }\n.sum-find, .sum-count, .sum-pagination { display: flex; gap: 14px; align-items: center; justify-content: space-between; }\n.sum-count { font-size: var(--fs-1); color: var(--ink2); }\n.sum-find .lab-search { flex: 1; min-width: 0; min-height: 42px; border-color: var(--line2); position: relative; }\n.sum-find .lab-search:focus-within { border-color: var(--brass); }\n.sum-find button[aria-pressed=true] { background: var(--brass-wash); border-color: var(--brass); }\n.sum-find input { width: 100%; }\n.sum-acts { flex-shrink: 0; }\n.sum-acts .plain, .sum-acts .primary { white-space: nowrap; }\n.sum-ledger { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 0 18px; }\n.sum-field:last-child { grid-column: 1/-1; }\n.sum-acts, .sum-step, .sum-vol-hd, .sum-banner { display: flex; align-items: center; gap: 8px; }\n.sum-acts, .sum-banner, .sum-vol-hd { flex-wrap: wrap; justify-content: space-between; }\n.sum-banner { margin-bottom: 12px; color: var(--ink2); font-size: var(--fs-1); border-bottom: 1px solid var(--line); }\n.sum-banner span { flex: 1; }\n.sum-model-col { display: grid; gap: 8px; width: min(250px, 40vw); }\n.sum-step span { min-width: 30px; font: 500 var(--fs-5)/1 var(--num); -webkit-text-stroke: var(--num-ink); text-align: center; color: var(--k); }\n.sum-step .plain { width: 40px; padding: 0; font-size: var(--fs-4); }\n.hm-sheet select, .hm-sheet textarea, .hm-sheet input[type=text] {\n  display: block; width: 100%; border: 1px solid var(--line2); border-radius: 0;\n  padding: 8px 10px; color: var(--ink); background: var(--sunk); font: var(--fs-2)/1.55 var(--sans);\n  min-height: 40px;\n}\n.hm-sheet textarea { resize: vertical; min-height: 76px; }\n.sum-field, .sum-vol { display: grid; gap: 6px; margin-top: 12px; }\n.sum-vol-hd small, .sum-field label, .sum-empty { color: var(--ink2); font-size: var(--fs-1); }\n.sum-vol-hd b { font: 600 var(--fs-3)/1.5 var(--serif); letter-spacing: var(--tr-1); }\n.sum-vol-hd small { display: block; margin-top: 2px; }\n.sum-vol-hd button[aria-pressed=\"true\"] { color: var(--teal); border-color: currentColor; }\n.sum-vol textarea { min-height: 120px; }\n.sum-msg { font-size: var(--fs-1); color: var(--ink2); overflow-wrap: anywhere; }\n.sum-msg.err { color: var(--rose); }\n.sum-acts .plain, .sum-acts .primary { padding-inline: 12px; }\n@media (max-width:720px) {\n  dialog.hm-sheet {\n    width: 100vw; margin: auto 0 0; --hh: 56px;\n    max-height: 92vh; max-height: 92dvh;\n  }\n  .hm-sheet .modal-foot { padding-bottom: max(12px, env(safe-area-inset-bottom)); }\n  .hm-sheet .quiet, .hm-sheet .sum-step button, .hm-sheet select, .hm-sheet summary { min-height: 44px; }\n  .hm-sheet .sum-step button { width: 44px; }\n  .hm-sheet .p-foot { flex-direction: row; align-items: center; gap: 8px; }\n  .p-foot .seg-chip { padding: 5px 9px; }\n  .p-tabs { padding: 0 16px; gap: 0; justify-content: space-between; }\n  .p-tabs button { min-height: 46px; letter-spacing: var(--tr-1); }\n  .p-scale { grid-template-columns: 80px minmax(0,1fr); gap: 10px; }\n  .p-caption { gap: 4px 12px; }\n  .sum-model-col { width: 100%; }\n  dialog.hm-archive { height: 92dvh; }\n  .sum-ledger { grid-template-columns: 100%; }\n  .sum-find, .sum-count, .sum-pagination { gap: 6px; }\n  .sum-find .lab-search { min-height: 44px; padding: 0 8px; }\n  .sum-find .plain { padding: 0 10px; font-size: var(--fs-1); }\n  .sum-find input { font-size: 16px; }\n  .hm-archive .sum-acts { flex-wrap: wrap; justify-content: flex-end; }\n  .hm-archive .sum-acts > button { padding-inline: 8px; }\n  .hm-archive .sum-msg:empty { display: none; }\n}\n@media (max-width:350px) {\n  .p-tabs button { font-size: var(--fs-2); letter-spacing: var(--tr-0); }\n  .p-foot .seg-chip { padding-inline: 6px; }\n  .p-foot .quiet { font-size: var(--fs-1); }\n}\n@media (max-height:480px) {\n  dialog.hm-sheet { --hh: 52px; max-height: calc(100dvh - 16px); }\n  .hm-sheet .dialogue > header { height: var(--hh); }\n  .hm-sheet .modal-foot { padding-block: 5px; }\n  .p-tabs button { min-height: 44px; }\n}\n\n/* 协议窗口换页保持同一高度。设置、档案和协议的最后一行都能完整滚到页脚之上。 */\ndialog.hm-sheet:not(.hm-archive) { height: min(86dvh, 700px); min-height: min(86dvh, 560px); }\ndialog.hub .detail, dialog.hm-sheet .detail, dialog.confirm-dlg .detail {\n  padding-bottom: max(32px, env(safe-area-inset-bottom));\n  scroll-padding-block: 18px 32px;\n  scrollbar-width: thin;\n  scrollbar-color: var(--line3) transparent;\n  -webkit-mask: none;\n  mask: none;\n  animation: none;\n}\ndialog .detail::-webkit-scrollbar { width: 5px; }\ndialog .detail::-webkit-scrollbar-thumb { background-color: var(--line3); }\ndialog.hub .detail[data-more], dialog.hm-sheet .detail[data-more] {\n  -webkit-mask-image: linear-gradient(black calc(100% - 28px), transparent);\n  mask-image: linear-gradient(black calc(100% - 28px), transparent);\n}\n.detail[data-more] + .modal-foot { position: relative; }\n.detail[data-more] + .modal-foot::before {\n  content: ''; position: absolute; left: 50%; top: -14px;\n  width: 7px; height: 7px; transform: rotate(45deg);\n  border: solid var(--brass); border-width: 0 1.5px 1.5px 0;\n  pointer-events: none;\n}\n@media (max-width:720px) {\n  dialog.hm-sheet:not(.hm-archive) { height: 92dvh; min-height: min(92dvh, 560px); }\n}\n@media (max-height:480px) {\n  dialog.hm-sheet:not(.hm-archive) { height: calc(100dvh - 16px); min-height: 0; }\n}\n\n/* 检索和档案窗口在独立的 Shadow DOM 内。 */\n.lab-search {display:flex;position:sticky;top:0;z-index:2;align-items:center;gap:10px;min-height:50px;padding:0 14px;border:1px solid var(--brass);\n  background:var(--surface);color:var(--brass);}\n.lab-search input {flex:1;min-width:0;border:none;color:var(--ink);background:transparent;font:16px/2 var(--sans);outline:none;}\n.lab-models .lab-inputs {display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;}\n.lab-models .lab-connection {border-bottom:1px solid var(--line2);}\n.lab-local { display: flex; align-items: center; justify-content: space-between; gap: 12px; color: var(--ink2); font-size: var(--fs-1); padding: 0 0 10px; border-bottom: 1px solid var(--line); }\n.lab-models .set-row {border:none;}\n.lab-models .lab-input {display:grid;gap:5px;color:var(--ink2);font-size:var(--fs-1);min-width:0;}\n.lab-input:first-child {grid-column:1/-1;}\n.lab-input input {background:var(--sunk);border:1px solid var(--line2);height:44px;width:100%;min-width:0;padding:8px 12px;font:16px/1.5 var(--sans);color:var(--ink);}\n.lab-models .lab-connection-tail {display:flex;justify-content:space-between;align-items:center;gap:15px;min-height:52px;font-size:var(--fs-1);color:var(--ink2);}\n.lab-notice {font-size:var(--fs-2);line-height:1.65;padding:12px 14px;background:var(--brass-wash);border-left:2px solid var(--brass);margin:0 0 6px;}\n#models-msg {color:var(--ink2);font-size:var(--fs-1);overflow-wrap:anywhere;}\n\n\n.sum-find .lab-search { position: static; }\n.sum-find .glyph { width: 18px; height: 18px; flex: none; }\n.lab-models .lab-local button { white-space: nowrap; }\n.lab-models input:focus-visible { outline: 2px solid var(--brass); outline-offset: 2px; }\n.lab-models .modal-foot { flex-wrap: wrap; }\n.lab-models .foot-acts { margin-left: auto; }\n@media (max-width: 720px) {\n  .lab-input input { padding: 8px; }\n  .lab-models .foot-acts { display: flex; gap: 8px; }\n}\n@media (max-width: 400px) {\n  .lab-models .lab-inputs { grid-template-columns: 100%; }\n  .lab-models .lab-local { align-items: flex-start; flex-direction: column; }\n}\n";
function sheetReturnFocus() {
  const el = D.activeElement?.shadowRoot?.activeElement || D.activeElement;
  const action = el?.dataset?.act;
  return () => {
    const target = el?.isConnected ? el : action && [...(D.getElementById(HOST_ID)?.shadowRoot?.querySelectorAll("[data-act]") || [])].find(n => n.dataset.act === action);
    target?.focus?.({ preventScroll: true });
  };
}
function sheetTheme(el) {
  readSavedTheme(); applyTheme(el);
  const grain = makeGrain();
  if (grain.url) el.style.setProperty("--grain", "url(" + grain.url + ")");
  return () => { if (grain.isBlob) try { (W.URL || URL).revokeObjectURL(grain.url); } catch {} };
}
const summaryEngine = (() => {
  const LEDGER_FIELDS = [
    ['timePlace', '当前时间与地点', '最近一次明确的时间、日期、天气与所处位置'],
    ['relations', '人物关系与态度', '重要角色对主角的称呼、信任/戒备、恩怨与情绪惯性'],
    ['inventory', '关键物品与状态', '持有道具、钱物余额、伤势、能力消耗与已变动的物件'],
    ['promises', '未决约定与伏笔', '尚未兑现的承诺、当前目标、欠账与已埋线索'],
    ['blindspots', '限知边界（保密项）', '谁还不知道什么秘密或底牌，避免后续角色隔空穿帮'],
  ];

  let busy = false, volumeSerial = 0;
  let pendingTask = null, revision = '', lastFailedBatch = '';
  const bindings = new WeakMap();
  const lengths = new WeakMap();
  // 只允许内部固定的错误说明进入面板，原始网络异常可能含地址、密钥或聊天内容。
  class ArchiveError extends Error {}
  const isHemini = ctx => Array.isArray(ctx?.chatCompletionSettings?.prompts) && CORE_SIGNATURE_IDS.every(id => ctx.chatCompletionSettings.prompts.some(p => p?.identifier === id));
  const chatKey = ctx => JSON.stringify([ctx?.chatId ?? ctx?.getCurrentChatId?.(), ctx?.characterId, ctx?.groupId]);
  const sourceStamp = m => heminiStamp(JSON.stringify([m?.is_user, m?.name, m?.mes, m?.swipe_id]));
  const storeStamp = s => heminiStamp(JSON.stringify(s || null));
  let autoTimer = null;
  let memoryPlan = null;
  let archiveSource;
  const capacity = ctx => [ctx.chatCompletionSettings?.openai_max_context,
    ctx.chatCompletionSettings?.openai_max_tokens].join('/');

  function emptyLedger() {
    return { timePlace: '', relations: '', inventory: '', promises: '', blindspots: '' };
  }

  function readCfg() {
    const def = { autoEnabled: true, batchSize: 12, keepRecent: 6, modelMode: 'main', profileId: '', customModel: '' };
    try {
      const raw = JSON.parse(pocket.summaryConfig() || 'null');
      if (raw && typeof raw === 'object') {
        const pid = String(raw.profileId || '');
        const cmod = String(raw.customModel || '').trim();
        let mode = raw.modelMode;
        if (mode !== 'main' && mode !== 'profile' && mode !== 'custom') {
          mode = pid ? 'profile' : (cmod ? 'custom' : 'main');
        }
        return {
          autoEnabled: !!raw.autoEnabled,
          batchSize: clampNum(raw.batchSize ?? 12, 6, 40, 1, 0),
          keepRecent: clampNum(raw.keepRecent ?? 6, 4, 20, 1, 0),
          modelMode: mode,
          profileId: pid,
          customModel: cmod,
        };
      }
    } catch { }
    return def;
  }

  function writeCfg(next) {
    try { pocket.saveSummaryConfig(JSON.stringify(next)); } catch { }
  }

  function updateCfg(patch) {
    const cur = readCfg();
    const merged = { ...cur, ...(patch && typeof patch === 'object' ? patch : {}) };
    const clean = {
      autoEnabled: !!merged.autoEnabled,
      batchSize: clampNum(merged.batchSize ?? 12, 6, 40, 1, 0),
      keepRecent: clampNum(merged.keepRecent ?? 6, 4, 20, 1, 0),
      modelMode: (merged.modelMode === 'profile' || merged.modelMode === 'custom') ? merged.modelMode : 'main',
      profileId: String(merged.profileId || ''),
      customModel: String(merged.customModel || '').trim(),
    };
    writeCfg(clean);
    try { quickBar.renderOnly(); } catch { }
    renderModal();
    return clean;
  }

  function getCtx() {
    try { return W.SillyTavern && typeof W.SillyTavern.getContext === 'function' ? pocket.context(W.SillyTavern.getContext()) : null; }
    catch { return null; }
  }

  // 打开面板、检查状态时不创建或补写存档。仅在用户变更成功时写入下一版。
  function getStore() {
    const s = getCtx()?.chatMetadata?.hemini_summary;
    if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
    return { ...s, volumes: Array.isArray(s.volumes) ? s.volumes : [] };
  }

  function getActiveVolumes(store, chatLen) {
    if (!store || !Array.isArray(store.volumes)) return [];
    return store.volumes.filter(v => v && !v.invalid && Number.isInteger(v.from) && v.from >= 1 &&
      Number.isInteger(v.to) && v.to >= v.from && v.to < chatLen);
  }

  function getStaleFutureVolumes(store, chatLen) {
    if (!store || !Array.isArray(store.volumes)) return [];
    return store.volumes.filter(v => v && (v.invalid || Number.isInteger(v.to) && v.to >= chatLen));
  }

  function effectiveLedger(store, chatLen) {
    if (!store) return emptyLedger();
    const stale = getStaleFutureVolumes(store, chatLen);
    if (stale.length) {
      const firstStale = stale.reduce((a, b) => (a.from <= b.from ? a : b));
      if (firstStale.prevLedger && typeof firstStale.prevLedger === 'object') {
        return { ...emptyLedger(), ...firstStale.prevLedger };
      }
      return emptyLedger();
    }
    return { ...emptyLedger(), ...(store.ledger || {}) };
  }

  function getLeakedFloors(store, chat) {
    if (!store || !Array.isArray(chat)) return [];
    const active = getActiveVolumes(store, chat.length);
    const leaked = [];
    for (const v of active) {
      const ids = Array.isArray(v.hiddenIds) ? v.hiddenIds : [];
      const kept = new Set(Array.isArray(v.stateKeptIds) ? v.stateKeptIds : []);
      for (const idx of ids) {
        if (kept.has(idx)) continue;
        if (idx > 0 && idx < chat.length && chat[idx] && !chat[idx].is_system) leaked.push(idx);
      }
    }
    return leaked;
  }

  function collectBatch(keepRecent) {
    const ctx = getCtx();
    const chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : [];
    if (chat.length <= keepRecent + 1) return [];
    const visibleOld = [];
    const archived = new Set(getActiveVolumes(getStore(), chat.length).flatMap(v => v.hiddenIds || []));
    // 楼层 0（开场白）永久保留不隐藏，只统计 1..N 中当前仍发给模型的楼层
    for (let i = Math.max(1,pocket.legacyCut()); i < chat.length; i++) {
      if (chat[i] && !chat[i].is_system && !archived.has(i)) visibleOld.push(i);
    }
    if (visibleOld.length <= keepRecent) return [];
    return visibleOld.slice(0, visibleOld.length - keepRecent);
  }

  const volumeChars = 24000;
  // 给下一条长回复留位置。按旧楼实际长度触发，不改玩家选的条数和保留楼数。
  function autoThreshold() {
    const cfg = externalProtocol?.getConfig?.(), ctx = getCtx(), settings = ctx?.chatCompletionSettings;
    if (!settings || !cfg || cfg.mode === 'off' || !(cfg.wordMax > 2400)) return volumeChars;
    const id = HeminiWords.id, enabled = adapter.readPromptMapFromOai(settings,ctx.characterId);
    const rule = settings.prompts?.find?.(p => p?.identifier === id);
    if (!enabled[id] || typeof rule?.content !== 'string' || rule.injection_position === 1 ||
        HeminiAdvanced.catalog(settings,{[id]:true},'',new Set()).get(rule.content.trim()) !== rule)
      return volumeChars;
    const {max} = HeminiWords.fit(cfg,settings.openai_max_tokens);
    return max > 2400 ? volumeChars - Math.min(max,volumeChars/2) : volumeChars;
  }
  // 以整楼为最小单位，保留超长楼、媒体及工具记录。自动总结一次只请求一批。
  function candidates(cfg, chat, countAll = false) {
    const batch = [], old = collectBatch(cfg.keepRecent);
    const threshold = autoThreshold();
    let size = 0, eligible = 0, full = false;
    for (const i of old) {
      const m = chat[i];
      if (m.extra?.media?.length || m.extra?.files?.length ||
          Object.getOwnPropertyDescriptor(m.extra || {}, 'image')?.value || Object.getOwnPropertyDescriptor(m.extra || {}, 'file')?.value ||
          m.extra?.tool_calls || m.extra?.tool_invocations ||
          typeof m.mes !== 'string' || m.mes.length > 64000) continue;
      let info = lengths.get(m);
      if (!info || info.source !== m.mes) {
        info = { source: m.mes, length: stripDirtyTags(m.mes).length };
        lengths.set(m, info);
      }
      const length = info.length + String(m.name || '').length + 24;
      if (!info.length || length > volumeChars) continue;
      eligible++;
      if (full) continue;
      // 下一楼放不下时不拆楼、不越过它去捡后面的短句。
      if (size + length > volumeChars) full = true;
      else {
        batch.push(i);
        size += length;
        full = size === volumeChars || batch.length === cfg.batchSize;
      }
      if (full && !countAll) break;
    }
    return { batch, eligible, skipped: old.length - eligible, threshold, size, ready: full || size >= threshold };
  }
  function nextBatch(cfg, chat, requireFull = false) {
    const { batch, ready } = candidates(cfg, chat);
    return requireFull && !ready ? [] : batch;
  }

  function stripDirtyTags(raw) {
    // 扫描一次，只移走完整模块。未闭合的标签不会吞掉后面的剧情。
    const text = String(raw || '');
    const src = externalProtocol?.getConfig?.().formatRepair ? HeminiDisplay.boundaries(text) : text;
    const re = /<(\/?)(think(?:ing)?|reasoning|options|mind(?:_log|_veil)?|clock|UpdateVariable|StatusPlaceHolderImpl)(?=[\s>]|\/\s*>)[^<>]*>/gi;
    let last = 0, open, depth = 0;
    const pieces = [];
    for (const m of src.matchAll(re)) {
      const tag = m[2].toLowerCase();
      if (/\/\s*>$/.test(m[0])) {
        if (!open && tag === 'statusplaceholderimpl') {
          pieces.push(src.slice(last,m.index)); last = m.index + m[0].length;
        }
      } else if (!open) {
        if (!m[1]) { open = { tag, index: m.index, from: m.index + m[0].length }; depth = 1; }
      } else if (tag === open.tag) {
        if (!m[1]) { depth++; continue; }
        if (--depth) continue;
        let prefix = src.slice(last, open.index);
        last = m.index + m[0].length;
        const fence = /(?:^|\n)[ \t]*\x60{3}[a-zA-Z]*\s*$/;
        if (fence.test(prefix)) {
          const end = /^\s*\x60{3}/.exec(src.slice(last));
          if (end) { prefix = prefix.replace(fence,'\n'); last += end[0].length; }
        }
        pieces.push(prefix);
        if (tag === 'clock') pieces.push('[时间地点：' + src.slice(open.from, m.index) + ']\n');
        open = null;
      }
    }
    pieces.push(src.slice(last));
    return pieces.join('').replace(/\n{3,}/g, '\n\n').trim();
  }

  function buildArchiveText(store, chatLen, vols = getActiveVolumes(store, chatLen)) {
    if (!store) return '';
    const l = effectiveLedger(store, chatLen);
    const hasLedger = LEDGER_FIELDS.some(([k]) => String(l[k] || '').trim());
    if (!vols.length && !hasLedger) return '';
    const lines = ['<hemini_story_archive>', '【剧情防遗忘档案：以下为已归档并隐藏的历史楼层权威记录，请保持前后事实一致并自然衔接最新对话】'];
    if (hasLedger) {
      lines.push('<story_ledger>');
      for (const [k, label] of LEDGER_FIELDS) {
        const val = String(l[k] || '').trim();
        if (val) lines.push('- ' + label + '：' + val);
      }
      lines.push('</story_ledger>');
    }
    if (vols.length) {
      lines.push('<archived_volumes>');
      for (const v of vols) {
        const txt = String(v.summary || '').trim();
        if (txt) lines.push('[第 ' + v.from + '～' + v.to + ' 楼] ' + txt);
      }
      lines.push('</archived_volumes>');
    }
    lines.push('</hemini_story_archive>');
    return lines.join('\n');
  }

  function syncInjection(cfg = externalProtocol?.getConfig?.()) {
    const ctx = getCtx();
    memoryPlan = null;
    if (!ctx || typeof ctx.setExtensionPrompt !== 'function') return;
    const chat = Array.isArray(ctx.chat) ? ctx.chat : [];
    const store = getStore();
    const vols = getActiveVolumes(store, chat.length);
    archiveSource = { key: chatKey(ctx), chat, store: ctx.chatMetadata?.hemini_summary, capacity: capacity(ctx),
      length: store?.volumes.length, chatLength: chat.length, metadata: ctx.chatMetadata,
      mode: cfg?.mode, memory: cfg?.memory, future: getStaleFutureVolumes(store, chat.length).length > 0 };
    const active = isHemini(ctx), all = active ? buildArchiveText(store, chat.length, vols) : '';
    let xml = all;
    if (active && vols.length && cfg && HeminiMemory.limitsFor(cfg)) {
      const plan = HeminiMemory.stage(vols, buildArchiveText(store, chat.length, []), ctx.chatCompletionSettings, cfg);
      xml = buildArchiveText(store, chat.length, plan.kept);
      memoryPlan = { ...plan, xml, chat, key: chatKey(ctx), metadata: ctx.chatMetadata };
    }
    revision = heminiStamp(all) + (all !== xml ? '/' + heminiStamp(xml) : '');
    for (const v of vols) if (!bindings.has(v)) {
      const ids = Array.isArray(v.hiddenIds) ? v.hiddenIds : [];
      bindings.set(v, ids.map(i => ({ row: chat[i], stamp: sourceStamp(chat[i]) })));
    }
    // position=0 (IN_PROMPT) 放到聊天历史前的系统区，缓存命中由服务商回执确认。
    try { ctx.setExtensionPrompt(SUMMARY_EXT_KEY, xml, 0, 0, false, 0); } catch { memoryPlan = archiveSource = null; }
  }

  // 宿主分配历史窗口之前，先让档案跟上模型和上下文长度的变化。
  function prepareArchive(ctx, cfg) {
    const last = archiveSource, store = ctx.chatMetadata?.hemini_summary;
    if (!store && !last?.store) return;
    if (!last || last.key !== chatKey(ctx) || last.chat !== ctx.chat || last.store !== store ||
        last.metadata !== ctx.chatMetadata || last.length !== store?.volumes?.length || last.capacity !== capacity(ctx) ||
        last.mode !== cfg.mode || last.memory !== cfg.memory || ctx.chat.length < last.chatLength ||
        (last.future && ctx.chat.length !== last.chatLength)) {
      validateSources();
      syncInjection(cfg);
    }
  }

  function getMemoryPlan(ctx, rows) {
    const p = memoryPlan;
    if (!ctx || !p || p.chat !== ctx.chat || p.metadata !== ctx.chatMetadata || p.key !== chatKey(ctx)) return null;
    if (p.xml && rows && !rows.some(r => r.id === SUMMARY_EXT_KEY && r.msg.role === 'system' && r.msg.content === p.xml)) return null;
    return p;
  }
  function recall(ctx, rows, options) {
    return HeminiMemory.recall(getMemoryPlan(ctx, rows), options);
  }

  function getBadge() {
    const cfg = readCfg();
    const ctx = getCtx();
    const chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : [];
    const store = getStore();
    const activeVols = getActiveVolumes(store, chat.length);
    const staleVols = getStaleFutureVolumes(store, chat.length);
    const pending = candidates(cfg, chat, true);
    const leaked = getLeakedFloors(store, chat);
    let hiddenCount = 0;
    let activeCount = 0;
    for (let i = 0; i < chat.length; i++) {
      if (!chat[i]) continue;
      if (chat[i].is_system) hiddenCount++;
      else activeCount++;
    }
    return {
      busy,
      autoEnabled: cfg.autoEnabled,
      batchSize: cfg.batchSize,
      keepRecent: cfg.keepRecent,
      batchChars: pending.size, autoThreshold: pending.threshold, autoReady: pending.ready,
      protectedCount: activeVols.reduce((n,v) => n+(Array.isArray(v.stateKeptIds)
        ? v.stateKeptIds.filter(i => chat[i] && !chat[i].is_system).length : 0),0),
      pendingCount: pending.eligible, skippedCount: pending.skipped, batchCount: pending.batch.length,
      volumeCount: activeVols.length,
      staleCount: staleVols.length,
      hiddenCount,
      activeCount,
      leakCount: leaked.length,
    };
  }

  function listConnectionProfiles() { return []; }
  async function callSummaryModel(systemPrompt, userPrompt, cfg) {
    if (cfg.modelMode === 'custom' && !cfg.customModel) throw new ArchiveError('请填写总结模型 ID。');
    return pocket.summarize(systemPrompt, userPrompt, cfg.modelMode==='custom'?cfg.customModel:undefined);
  }
  function parseSummaryJson(rawText) {
    let s = String(rawText || '').trim();
    // 仅移除回答开头的完整思考块，不替换 JSON 值里的同名标签。
    while (/^<(?:thinking|think|reasoning)(?=[\s>])/i.test(s)) {
      const block = /^<(thinking|think|reasoning)(?=[\s>])[^<>]*>[\s\S]*?<\/\1\s*>\s*/i.exec(s);
      if (!block) throw new ArchiveError('总结回复中的思考块未闭合，未写入档案。');
      s = s.slice(block[0].length);
    }
    s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const start = s.indexOf('{');
    const end = s.lastIndexOf('}');
    if (start >= 0 && end > start) s = s.slice(start, end + 1);
    let obj;
    try { obj = JSON.parse(s); }
    catch { throw new ArchiveError('总结模型未返回完整的 JSON，请检查输出是否被截断。'); }
    const value = obj?.volume_summary ?? obj?.summary;
    const vol = typeof value === 'string' && value.length <= 8000 ? value.trim() : '';
    if (!vol) throw new ArchiveError('模型返回缺少 volume_summary 内容');
    const rawL = (obj.ledger && typeof obj.ledger === 'object') ? obj.ledger : {};
    const ledger = {};
    for (const [k] of LEDGER_FIELDS) {
      if (typeof rawL[k] === 'string' && rawL[k].trim()) ledger[k] = rawL[k].trim();
    }
    return { volume_summary: vol, ledger };
  }

  function beginTask(ctx) {
    const task = { ctx, key: chatKey(ctx), chat: ctx.chat, metadata: ctx.chatMetadata,
      stamp: storeStamp(ctx.chatMetadata.hemini_summary), failure: '' };
    busy = true; pendingTask = task;
    return task;
  }
  function isCurrent(task) {
    const ctx = getCtx();
    return !runtimeDisposed && task === pendingTask && task.key === chatKey(ctx) && task.chat === ctx?.chat &&
      task.metadata === ctx.chatMetadata && isHemini(ctx);
  }
  function validTask(task) {
    return isCurrent(task) && task.stamp === storeStamp(task.metadata.hemini_summary);
  }
  function finishTask(task) {
    clearTimeout(task.timer);
    if (pendingTask !== task) return;
    pendingTask = null; busy = false;
    try { quickBar.renderOnly(); } catch { }
    renderModal();
  }
  function cancelTask() {
    const task = pendingTask;
    if (!task) return;
    pendingTask = null; busy = false;
    clearTimeout(task.timer);
    task.cancel?.();
  }
  function updateHidden(row, i, hidden, id) {
    row.is_system = !!hidden;
    if (id) { row.extra = { ...row.extra, hemini_archive: id }; }
    else if (row.extra?.hemini_archive) delete row.extra.hemini_archive;
    try {
      const el = D.querySelector('.mes[mesid="' + i + '"]');
      el?.setAttribute('is_system', hidden ? 'true' : 'false');
    } catch { }
  }

  // 新卷持久化短指纹。删楼、编辑或换分支时从第一处不一致开始失效，不能靠楼数长回来自动复活。
  // 旧卷无指纹时只信任当前页已观察到的楼层，不把重排后的索引当作所有权。
  function restoreState(chat,store) {
    const pc=externalProtocol?.getConfig?.();
    if (pc?.mode!=='full' || !pc.keepState) return;
    // 每卷只记对应状态最后一次出现的楼号，不缓存状态值。能恢复的必须仍是本卷亲自隐藏的原候选。
    const owned=new Map();
    let first=chat.length;
    for (const v of getActiveVolumes(store,chat.length)) {
      if (!v.id || !Array.isArray(v.stateCandidates) || !Array.isArray(v.sources) || !Array.isArray(v.hiddenIds)) continue;
      for (const i of v.stateCandidates) {
        if (!Number.isInteger(i) || i<v.from || i>v.to) continue;
        const row=chat[i], n=v.hiddenIds.indexOf(i);
        if (n<0 || !row?.is_system || row.is_user || row.extra?.hemini_archive!==v.id || sourceStamp(row)!==v.sources[n]) continue;
        owned.set(i,v);
        first=Math.min(first,i);
      }
    }
    if (!owned.size) return;
    for (const i of HeminiTurnState.protect(chat,first,owned)) {
      const v=owned.get(i);
      if (!v) continue;
      v.stateKeptIds=[...new Set([...(Array.isArray(v.stateKeptIds)?v.stateKeptIds:[]),i])];
      updateHidden(chat[i],i,false);
    }
  }

  function validateSources() {
    const ctx = getCtx(), chat = ctx?.chat, store = getStore();
    if (!isHemini(ctx) || !store || !Array.isArray(chat)) return;
    let invalid = false;
    const restore = new Set(), old = new Set();
    for (const v of store.volumes) {
      if (!v || typeof v !== 'object') continue;
      const observed = bindings.get(v), ids = Array.isArray(v.hiddenIds) ? v.hiddenIds : [];
      invalid ||= !!v.invalid || v.to >= chat.length || ids.some((i, n) => {
        if (!Number.isInteger(i) || i <= 0 || !chat[i]) return true;
        const stamp = v.sources?.[n] || observed?.[n]?.stamp;
        return !!stamp && stamp !== sourceStamp(chat[i]);
      });
      if (!invalid) continue;
      v.invalid = true;
      if (v.id) restore.add(v.id);
      if (!v.sources && observed) for (const item of observed) if (item.row) old.add(item.row);
    }
    if (invalid) for (let i = 1; i < chat.length; ++i) {
      const row = chat[i];
      if (row && (restore.has(row.extra?.hemini_archive) || old.has(row) && row.is_system)) updateHidden(row, i, false);
    }
    restoreState(chat,store);
  }

  async function applyChange(task, patch, ids = [], owner = '') {
    if (!validTask(task)) throw new ArchiveError('档案已变更');
    const { ctx, chat, metadata } = task;
    const before = metadata.hemini_summary;
    const next = { version: 1, ...before, ...patch };
    const flags = [];
    const save = ctx.saveChat || ctx.saveChatConditional || ctx.saveMetadata;
    if (typeof save !== 'function') throw new ArchiveError('酒馆没有保存接口');
    try {
      metadata.hemini_summary = next;
      for (const i of ids) {
        if (!Number.isInteger(i) || i < 1 || !chat[i]) continue;
        const row = chat[i], original = { row, i, system: row.is_system, had: Object.hasOwn(row, 'is_system'), extra: row.extra,
          hadExtra: Object.hasOwn(row, 'extra'), archive: row.extra?.hemini_archive };
        flags.push(original);
        updateHidden(row, i, !!owner, owner === true ? next.volumes.find(v => v.hiddenIds?.includes(i))?.id : owner);
      }
      syncInjection();
      // 当前酒馆的 saveMetadata 和 saveChat 同源。只请求一次，不把无返回值视为磁盘回执。
      if (await save.call(ctx) === false) throw new ArchiveError('保存失败');
    } catch (error) {
      task.failure = '酒馆保存失败，请检查存档。';
      if (metadata.hemini_summary === next) {
        if (before === undefined) delete metadata.hemini_summary;
        else metadata.hemini_summary = before;
        for (const f of flags) {
          const { row, i } = f;
          if (row.is_system !== !!owner) continue;
          if (isCurrent(task) && chat[i] === row) updateHidden(row, i, f.system, f.archive);
          if (f.had) row.is_system = f.system;
          else delete row.is_system;
          if (f.archive && f.extra) f.extra.hemini_archive = f.archive;
          if (f.hadExtra) row.extra = f.extra;
          else delete row.extra;
        }
        if (isCurrent(task)) syncInjection();
      }
      throw error;
    }
  }

  // 状态楼照常入卷和校验来源。只推迟隐藏，避免跳过旧楼，日后把旧事件当成新进展再次归档。
  // 新一卷保存时，只有原卷、原楼和当前候选仍完全匹配，才允许让位给更新的可见记录。
  function stateRetention(chat, prior, vol) {
    const pc=externalProtocol?.getConfig?.();
    const waiting = new Map();
    let first=vol.from;
    for (const v of prior) {
      if (!Array.isArray(v.stateKeptIds) || !Array.isArray(v.hiddenIds) || !Array.isArray(v.sources)) continue;
      for (const i of v.stateKeptIds) {
        const m=chat[i], n=v.hiddenIds.indexOf(i);
        if (!Number.isInteger(i) || i<1 || i>=vol.from || n<0 || !m || m.is_user || m.is_system ||
            m.extra?.hemini_archive || sourceStamp(m)!==v.sources[n]) continue;
        waiting.set(i,v);
        first=Math.min(first,i);
      }
    }
    const keep=pc?.mode==='full' && pc.keepState ? HeminiTurnState.protect(chat,first) : new Set();
    if (pc?.mode==='full' && pc.keepState) {
      const local=HeminiTurnState.protect(chat,vol.from,null,vol.to);
      vol.stateCandidates=vol.hiddenIds.filter(i=>local.has(i));
    }
    const held=vol.hiddenIds.filter(i=>keep.has(i));
    if (held.length) vol.stateKeptIds=held;
    const hide=vol.hiddenIds.filter(i=>!keep.has(i));
    const volumes=prior.map(v=>{
      if (!Array.isArray(v.stateKeptIds)) return v;
      const active=[];
      for (const i of v.stateKeptIds) if (waiting.get(i)===v) {
        if (keep.has(i)) active.push(i);
        else hide.push(i);
      }
      const priorCandidates=Array.isArray(v.stateCandidates)?v.stateCandidates:[];
      return {...v,stateKeptIds:active,stateCandidates:[...new Set([...priorCandidates,...v.stateKeptIds])]};
    });
    return {volumes:[...volumes,vol],hide,held:held.length};
  }

  async function summarizeNow(isAuto) {
    if (busy) return { ok: false, msg: '正在总结中，请稍候' };
    const ctx = getCtx();
    const chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : [];
    const cfg = readCfg();
    if (!isHemini(ctx) || !ctx?.chatMetadata) return { ok: false, msg: '当前聊天未使用 Hemini 或没有可用档案' };
    const batch = nextBatch(cfg, chat, isAuto);
    if (!batch.length) {
      const m = '暂无可总结旧楼（始终保留开场白与最近 ' + cfg.keepRecent + ' 楼）';
      if (!isAuto) setModalStatus(m, false);
      return { ok: false, msg: m };
    }
    const signature = batch.map(i => i + '/' + sourceStamp(chat[i])).join('|');
    if (isAuto && lastFailedBatch === signature) return { ok: false, msg: '上次未成功，已保留原文' };
    const task = beginTask(ctx);
    setModalStatus('正在总结第 ' + batch[0] + '～' + batch[batch.length - 1] + ' 楼（共 ' + batch.length + ' 条）…', false);
    try { quickBar.renderOnly(); } catch { }
    renderModal();

    try {
      const store = getStore();
      const prevLedger = effectiveLedger(store, chat.length);
      const ledgerBlock = LEDGER_FIELDS.map(([k, label]) => '- ' + label + '：' + (prevLedger[k] || '暂无')).join('\n');
      const transcript = batch.map(idx => {
        const m = chat[idx];
        const who = m.is_user ? (m.name || '玩家') : (m.name || '角色');
        const cleaned = stripDirtyTags(m.mes || '');
        return '[第 ' + idx + ' 楼 · ' + who + ']\n' + cleaned;
      }).join('\n\n');

      const sysPrompt =
        '你是严谨的小说剧情档案员。你的任务是把一批旧对话压缩为客观、准确、防失忆的分卷纪要，并基于已有长期账本做增量更新。\n' +
        '核心要求：\n' +
        '1. 只输出纯 JSON 对象，不要额外寒暄或解释，字段固定为：{"volume_summary":"...","ledger":{"timePlace":"...","relations":"...","inventory":"...","promises":"...","blindspots":"..." } }\n' +
        '2. volume_summary：用 240～420 字按因果顺序写清本批次发生的具体事件、冲突结果、关键承诺与情绪转折，保留准确人名、地名、道具名与数字，不要用空洞抒情概括。\n' +
        '3. ledger：对照旧账本做增量合并更新——已发生变化的更新为最新状态，仍有效且本批次未提及的旧物品、旧约定、旧伏笔和限知秘密必须保留，不要静默删失；已兑现或失效的才移除或标为已结案。\n' +
        '4. blindspots 专记物理限知边界（例如某角色不知道的秘密或主角未公开的底牌），避免后续角色穿帮。';

      const userPrompt =
        '【当前已有长期状态账本】\n' + ledgerBlock + '\n\n' +
        '【本批次待归档楼层（第 ' + batch[0] + '～' + batch[batch.length - 1] + ' 楼）】\n' + transcript + '\n\n' +
        '请输出严格 JSON：';

      const raw = await Promise.race([callSummaryModel(sysPrompt, userPrompt, cfg), new Promise((_, reject) => {
        task.cancel = () => reject(new ArchiveError('总结任务已过期'));
        task.timer = setTimeout(task.cancel, 90000);
      })]);
      clearTimeout(task.timer);
      if (!validTask(task) || signature !== nextBatch(cfg, chat, isAuto).map(i => i + '/' + sourceStamp(chat[i])).join('|') ||
          JSON.stringify(cfg) !== JSON.stringify(readCfg())) throw new ArchiveError('聊天、资料或总结设置已变，忽略旧回执');
      const parsed = parseSummaryJson(raw);

      // 只在结果有效且仍属于同一聊天时提交。
      const mergedLedger = { ...prevLedger };
      for (const [k] of LEDGER_FIELDS) {
        if (parsed.ledger[k]) mergedLedger[k] = parsed.ledger[k];
      }
      let id;
      do { id = 'vol_' + Date.now() + '_' + (++volumeSerial); }
      while (store?.volumes.some(v => v?.id === id));
      const vol = {
        id,
        from: batch[0],
        to: batch[batch.length - 1],
        hiddenIds: batch.slice(),
        summary: parsed.volume_summary,
        prevLedger,
        createdAt: Date.now(),
        sources: batch.map(i => sourceStamp(chat[i])),
      };
      const {volumes,hide,held}=stateRetention(chat,getActiveVolumes(store,chat.length),vol);
      await applyChange(task,{volumes,ledger:mergedLedger},hide,true);
      lastFailedBatch = '';
      if (!isCurrent(task)) return { ok: true, msg: '已提交原聊天的归档' };

      const okMsg = (held ? '已归档第 ' : '已归档并隐藏第 ') + batch[0] + '～' + batch[batch.length - 1] +
        ' 楼（共 ' + batch.length + ' 条）' + (held ? '，其中 ' + held + ' 条保留最新状态' : '');
      setModalStatus(okMsg, false);
      if (isAuto) {
        try { quickBar.flash('自动总结完成：' + batch[0] + '～' + batch[batch.length - 1] + ' 楼已隐藏'); } catch { }
      }
      return { ok: true, msg: okMsg };
    } catch (err) {
      const errMsg = '本次总结未完成，保留原对话。' + (task.failure || (err instanceof ArchiveError ? err.message : '请核对模型配置、返回格式或聊天是否变化。'));
      if (!isCurrent(task)) return { ok: false, msg: errMsg };
      if (isAuto) lastFailedBatch = signature;
      setModalStatus(errMsg, true);
      if (isAuto) {
        pocket.notify('自动总结未完成，原文已保留，可在故事记忆重试')
      }
      return { ok: false, msg: errMsg };
    } finally {
      finishTask(task);
    }
  }

  async function editArchive(make) {
    if (busy) return;
    const ctx = getCtx();
    if (!isHemini(ctx) || !ctx?.chatMetadata) return;
    const task = beginTask(ctx);
    try {
      const store = getStore(), chat = ctx.chat;
      const volumes = getActiveVolumes(store, chat.length);
      const ledger = effectiveLedger(store, chat.length);
      const change = make({ store, volumes, ledger, chat });
      if (!change) return;
      await applyChange(task, { volumes, ledger, ...change.patch }, change.ids, change.owner);
      if (isCurrent(task)) {
        change.onSaved?.();
        setModalStatus(change.text, false);
      }
    } catch {
      if (isCurrent(task)) setModalStatus('档案未能保存，已保留原设置。', true);
    } finally { finishTask(task); }
  }

  function undoLastVolume() {
    return editArchive(({ store, volumes, chat }) => {
      if (!store?.volumes.length) return;
      const vol = volumes.pop();
      if (!vol) return { text: '已清理过期卷并回退账本状态' };
      const ids = (Array.isArray(vol.hiddenIds) ? vol.hiddenIds : []).filter((i, n) =>
        !vol.sources || chat[i]?.extra?.hemini_archive === vol.id && sourceStamp(chat[i]) === vol.sources[n]);
      return { ids, patch: { ledger: { ...emptyLedger(), ...vol.prevLedger } },
        text: '已撤销第 ' + vol.from + '～' + vol.to + ' 楼归档，并恢复对应原文楼层' };
    });
  }
  function repairHiddenFloors() {
    return editArchive(({ store, chat }) => {
      const ids = getLeakedFloors(store, chat);
      if (!ids.length) return;
      return { ids, owner: true, text: '已补齐隐藏 ' + ids.length + ' 条已归档旧楼' };
    });
  }
  function pruneFutureVolumes() {
    return editArchive(({ store, volumes }) => {
      if (!store) return;
      return { text: '已清理 ' + (store.volumes.length - volumes.length) + ' 条失效卷并回退账本' };
    });
  }
  const volumeKey = v => JSON.stringify([v.id ?? null, v.from, v.to]);
  // 模型写入与手工编辑共用同一处存盘及回滚。界面仅提交改过的字段，允许翻页后合并保存。
  function saveManualEdits(edits, onSaved) {
    if (!edits.size) return;
    return editArchive(({ volumes, ledger }) => {
      for (const [k] of LEDGER_FIELDS) {
        const key = 'ledger/' + k;
        if (edits.has(key)) ledger[k] = edits.get(key).trim();
      }
      let restored = false;
      const updated = volumes.map(v => {
        const key = volumeKey(v), note = 'vol/' + key, pin = 'pin/' + key;
        if (!edits.has(note) && !edits.has(pin)) return v;
        const next = { ...v };
        if (edits.has(note)) {
          const text = edits.get(note).trim();
          if (text) next.summary = text;
          else restored = true;
        }
        if (edits.has(pin)) {
          if (edits.get(pin)) next.pinned = true;
          else delete next.pinned;
        }
        return next;
      });
      return { patch: { volumes: updated }, text: restored ? hintOf('blank') : '已保存修改。', onSaved };
    });
  }
  function archiveView() {
    const cfg = readCfg(), ctx = getCtx(), chat = ctx?.chat || [];
    const store = getStore(), vols = getActiveVolumes(store, chat.length);
    const plan = ctx && getMemoryPlan(ctx);
    const badge = getBadge();
    return { cfg, badge, vols, ledger:effectiveLedger(store,chat.length),
      pool:new Set((plan?.pool || []).map(item => item.vol)), count:badge.batchCount, busy };
  }
  const { openModal, closeModal, renderModal, setModalStatus } = createArchiveUI({
    fields: LEDGER_FIELDS, volumeKey, view: archiveView, profiles: listConnectionProfiles,
    prepare: () => syncInjection(), updateCfg, setModel: customModel => writeCfg({ ...readCfg(), customModel }), save: saveManualEdits, run: () => summarizeNow(false),
    undo: undoLastVolume, repair: repairHiddenFloors, prune: pruneFutureVolumes,
  });

  function scheduleAutoCheck() {
    if (autoTimer) { try { clearTimeout(autoTimer); } catch { } autoTimer = null; }
    if (runtimeDisposed || busy) return;
    const cfg = readCfg();
    if (!cfg.autoEnabled) return;
    const scheduled = chatKey(getCtx());
    autoTimer = setTimeout(async () => {
      autoTimer = null;
      if (runtimeDisposed || busy) return;
      const liveCfg = readCfg();
      if (!liveCfg.autoEnabled) return;
      // 检查是否仍在生成中（避免与流式输出冲突）
      const stopBtn = D.getElementById('mes_stop');
      if (stopBtn && stopBtn.offsetParent !== null && W.getComputedStyle(stopBtn).display !== 'none') return;
      const liveEnv = await adapter.load().catch(() => null);
      if (!liveEnv || !liveEnv.isHemini || scheduled !== chatKey(getCtx()) || runtimeDisposed) return;
      if (readCfg().autoEnabled) await summarizeNow(true);
    }, 1500);
  }

  function start() {
    validateSources();
    syncInjection();
    const ctx = getCtx();
    const es = ctx && ctx.eventSource;
    const et = ctx && ctx.eventTypes;
    if (es && typeof es.on === 'function' && et) {
      const onChatSync = () => {
        validateSources();
        syncInjection();
        try { quickBar.renderOnly(); } catch { }
      };
      // MVU 更新变量时会重绘同一楼。只让新收件对应的候选触发一次自动总结。
      let pendingRender;
      const onReceived = id => {
        const msg = getCtx()?.chat?.[id];
        pendingRender = msg && !msg.is_user && !msg.is_system ? { msg, swipe: msg.swipe_id } : null;
      };
      if (et.MESSAGE_RECEIVED) {
        es.on(et.MESSAGE_RECEIVED, onReceived);
        cleanupFns.push(() => { try { (es.removeListener || es.off)?.call(es, et.MESSAGE_RECEIVED, onReceived); } catch { } });
      }
      const onAiRendered = id => {
        syncInjection();
        try { quickBar.renderOnly(); } catch { }
        if (et.MESSAGE_RECEIVED) {
          const chat = getCtx()?.chat, msg = chat?.[id];
          if (!pendingRender || pendingRender.msg !== msg || pendingRender.swipe !== msg.swipe_id ||
              id !== chat.length - 1) return;
          pendingRender = null;
        }
        scheduleAutoCheck();
      };
      if (et.CHARACTER_MESSAGE_RENDERED) {
        es.on(et.CHARACTER_MESSAGE_RENDERED, onAiRendered);
        cleanupFns.push(() => { try { (es.removeListener || es.off)?.call(es, et.CHARACTER_MESSAGE_RENDERED, onAiRendered); } catch { } });
      }
      const onSwitch = () => {
        pendingRender = null;
        clearTimeout(autoTimer); autoTimer = null;
        cancelTask(); closeModal(); lastFailedBatch = '';
        onChatSync();
      };
      for (const ev of [et.CHAT_CHANGED, et.OAI_PRESET_CHANGED_AFTER].filter(Boolean)) {
        es.on(ev, onSwitch);
        cleanupFns.push(() => { try { (es.removeListener || es.off)?.call(es, ev, onSwitch); } catch { } });
      }
      for (const ev of [et.MESSAGE_DELETED, et.MESSAGE_SWIPED, et.MESSAGE_EDITED, et.MESSAGE_UPDATED, et.MESSAGE_SWIPE_DELETED].filter(Boolean)) {
        es.on(ev, onChatSync);
        cleanupFns.push(() => { try { (es.removeListener || es.off)?.call(es, ev, onChatSync); } catch { } });
      }
    }
    cleanupFns.push(() => {
      if (autoTimer) { try { clearTimeout(autoTimer); } catch { } autoTimer = null; }
      cancelTask(); closeModal();
      const c = getCtx();
      if (c && typeof c.setExtensionPrompt === 'function') {
        try { c.setExtensionPrompt(SUMMARY_EXT_KEY, '', 0, 0, false, 0); } catch { }
      }
    });
  }

  return { isBusy:()=>busy, start, syncInjection, prepareArchive, getMemoryPlan, recall, hasArchive: () => !!memoryPlan, getRevision: () => revision, getBadge, openModal, closeModal, summarizeNow, undoLastVolume, pruneFutureVolumes, repairHiddenFloors, buildArchiveText, readCfg, writeCfg, updateCfg, listProfiles: listConnectionProfiles };
})();
summaryEngine.start();

// ── 正文 / 选项底部可隐藏快捷调档条（Tideline 潮痕细线风 · 0/1/2/3 档 + BDSM） ──
const QUICKBAR_CSS = `
:host {
  display: block;
  margin-top: 8px;
  font-family: -apple-system, 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', sans-serif;
  --ink: #ebe7de;
  --ink2: rgba(235, 231, 222, .74);
  --ink3: rgba(235, 231, 222, .50);
  --line: rgba(235, 231, 222, .12);
  --line2: rgba(235, 231, 222, .22);
  --brass: #c4903f;
  --rose: #d9848b;
  --rose-wash: rgba(217, 132, 139, .14);
  --serif: 'Songti SC', 'Noto Serif SC', 'Source Han Serif SC', STSong, serif;
}
:host(.light-ink) {
  --ink: #2b2720;
  --ink2: rgba(43, 39, 32, .76);
  --ink3: rgba(43, 39, 32, .52);
  --line: rgba(43, 39, 32, .11);
  --line2: rgba(43, 39, 32, .22);
  --brass: #9b6a1e;
  --rose: #9b3d47;
  --rose-wash: rgba(155, 61, 71, .10);
}
* { box-sizing: border-box; }
button {
  appearance: none;
  font: inherit;
  color: inherit;
  background: transparent;
  border: 0;
  cursor: pointer;
}
button:disabled { opacity: .45; cursor: not-allowed; }
.qb-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 12px;
  padding: 6px 2px 2px;
  border-top: 1px solid var(--line);
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--ink2);
}
.qb-left, .qb-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.qb-lbl {
  font-family: var(--serif);
  font-weight: 600;
  letter-spacing: .08em;
  color: var(--ink3);
  margin-right: 2px;
}
.qb-seg {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--line2);
}
.qb-lv {
  min-width: 28px;
  height: 24px;
  padding: 0 7px;
  font-variant-numeric: tabular-nums;
  color: var(--ink3);
  border-right: 1px solid var(--line);
  transition: color .16s, background-color .16s;
}
.qb-lv:last-child { border-right: 0; }
.qb-lv:hover:enabled { color: var(--ink); }
.qb-lv[aria-checked="true"] {
  color: var(--ink);
  background: rgba(128, 128, 128, .12);
  font-weight: 600;
}
.qb-lv.rose[aria-checked="true"] {
  color: var(--rose);
  background: var(--rose-wash);
  box-shadow: inset 0 -1.5px 0 var(--rose);
}
.qb-sep {
  width: 1px;
  height: 13px;
  background: var(--line2);
  margin: 0 2px;
}
.qb-bdsm {
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--line2);
  font-size: 12px;
  letter-spacing: .04em;
  color: var(--ink3);
  transition: color .16s, border-color .16s, background-color .16s;
}
.qb-bdsm:hover:enabled { color: var(--ink); border-color: var(--ink3); }
.qb-bdsm[aria-pressed="true"] {
  color: var(--rose);
  border-color: var(--rose);
  background: var(--rose-wash);
}
.qb-bdsm.off-strike { text-decoration: line-through; }
.qb-bdsm.standby { opacity: .68; }
.qb-sum {
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--line2);
  font-size: 12px;
  letter-spacing: .03em;
  color: var(--ink2);
  transition: color .16s, border-color .16s, background-color .16s;
}
.qb-sum:hover:enabled { color: var(--ink); border-color: var(--brass); }
.qb-sum.active { color: var(--brass); border-color: var(--brass); }
.qb-sum.warn { color: var(--rose); border-color: var(--rose); background: var(--rose-wash); }
.qb-msg {
  font-size: 11.5px;
  color: var(--brass);
  letter-spacing: .02em;
}
.qb-act {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 24px;
  padding: 0;
  color: var(--ink3);
  transition: color .16s;
}
.qb-act:hover:enabled { color: var(--ink); }
.qb-act:focus-visible { outline: 1px solid var(--brass); outline-offset: 1px; }
.qb-act.hot { color: var(--rose); }
.qb-act svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.25;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.qb-right { gap: 2px; }
/* 收起后只留齿轮和闭上的眼睛；上边距与展开时一致，眼睛原地闭上不跳位 */
.qb-fold-row {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 2px;
  padding: 6px 2px 2px;
  border-top: 1px solid transparent;
}
.qb-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 8px;
  border: 1px solid var(--line);
  font-size: 11.5px;
  color: var(--ink3);
  transition: color .16s, border-color .16s;
}
.qb-pill:hover { color: var(--ink); border-color: var(--line2); }
.qb-pill.hot { color: var(--rose); border-color: var(--rose); background: var(--rose-wash); }
`;

// 底栏与新手引导共用的线描小图标（描边跟随文字颜色）
const QB_ICON_GEAR = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5" stroke-width="2.1" stroke-dasharray="2.16 2.16" stroke-linecap="butt"/><circle cx="8" cy="8" r="4.15"/><circle cx="8" cy="8" r="1.55"/></svg>';
const QB_ICON_EYE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.6 8C3.5 4.9 5.7 3.5 8 3.5S12.5 4.9 14.4 8C12.5 11.1 10.3 12.5 8 12.5S3.5 11.1 1.6 8Z"/><circle cx="8" cy="8" r="1.9"/></svg>';
const QB_ICON_EYE_SHUT = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.6 7.2C3.5 9.9 5.7 11 8 11S12.5 9.9 14.4 7.2"/><path d="M3.7 9.4 2.7 10.9M6 10.7l-.5 1.7M10 10.7l.5 1.7M12.3 9.4l1 1.5"/></svg>';
const QB_GEAR_BTN = '<button type="button" class="qb-act" data-qb="panel" title="打开 Hemini 设置" aria-label="打开 Hemini 设置">' + QB_ICON_GEAR + '</button>';

const quickBar = (() => {
  let qbHost = null;
  let qbRoot = null;
  let qbBusy = false;
  let qbMsg = '';
  let qbMsgTimer = null;
  let qbState = { level: 0, bdsm: readBdsmPref(), canWrite: false, isHemini: false };
  let syncQueued = false;
  let chatObs = null;

  function findLatestAiContainer() {
    const chat = D.getElementById('chat');
    if (!chat) return null;
    const allMes = Array.from(chat.querySelectorAll('.mes'));
    let target = null;
    for (let i = allMes.length - 1; i >= 0; i--) {
      const m = allMes[i];
      if (m.getAttribute('is_user') === 'true' || m.getAttribute('is_system') === 'true') continue;
      target = m;
      break;
    }
    if (!target) return null;
    const block = target.querySelector('.mes_block');
    const text = target.querySelector('.mes_text');
    return { mes: target, block, text };
  }

  function unmount() {
    if (qbHost) {
      try { qbHost.remove(); } catch { }
      qbHost = null;
      qbRoot = null;
    }
    try {
      const stale = D.getElementById(QUICKBAR_HOST_ID);
      if (stale) stale.remove();
    } catch { }
  }

  function setFlash(msg) {
    qbMsg = msg || '';
    if (qbMsgTimer) { try { clearTimeout(qbMsgTimer); } catch { } qbMsgTimer = null; }
    render();
    if (qbMsg) {
      qbMsgTimer = setTimeout(() => {
        qbMsg = '';
        qbMsgTimer = null;
        render();
      }, 2200);
    }
  }

  function render() {
    if (!qbHost || !qbRoot) return;
    qbHost.classList.toggle('light-ink', detectHostLight());
    const folded = readQuickBarFold();
    const lv = qbState.level;
    const bdsm = qbState.bdsm;
    const dis = qbBusy || !qbState.canWrite;
    const body = qbRoot.getElementById('qb-wrap');
    if (!body) return;

    if (folded) {
      const sb = summaryEngine.getBadge();
      const tag = '亲密 · ' + r18Label(lv) + (lv === 3 ? (bdsm ? ' · BDSM' : ' · 无 BDSM') : '') +
        (sb.volumeCount > 0 ? (' · ' + sb.volumeCount + ' 卷') : '');
      body.innerHTML =
        '<div class="qb-fold-row">' +
          QB_GEAR_BTN +
          '<button type="button" class="qb-act' + (lv !== 0 ? ' hot' : '') + '" data-qb="unfold" title="展开底栏（' + esc(tag) + '）" aria-label="展开底栏，' + esc(tag) + '">' + QB_ICON_EYE_SHUT + '</button>' +
        '</div>';
      return;
    }

    const lvBtns = [0, 1, 2, 3].map(n => {
      const titles = ['0 档：关闭亲密词库', '1 档：慢火温存', '2 档：强势征服', '3 档：狂野极限（按右侧 BDSM 开关过滤）'];
      return '<button type="button" class="qb-lv' + (n > 0 ? ' rose' : '') + '" role="radio" aria-checked="' + (lv === n ? 'true' : 'false') + '" data-qb="lv|' + n + '" title="' + titles[n] + '"' + (dis ? ' disabled' : '') + '>' + n + '</button>';
    }).join('');

    const bdsmCls = 'qb-bdsm' + (!bdsm ? ' off-strike' : '') + (lv !== 3 ? ' standby' : '');
    const bdsmTitle = (lv === 3 ? '当前 3 档的 BDSM' : '快捷 3 档默认包含 BDSM') + (bdsm ? '，点击关闭' : '，点击开启');

    const sb = summaryEngine.getBadge();
    const sumLabel = sb.busy
      ? '总结中…'
      : (sb.leakCount > 0
        ? ('总结 · 待修 ' + sb.leakCount)
        : (sb.pendingCount > 0
          ? ('总结 ' + sb.pendingCount + '/' + sb.batchSize)
          : (sb.volumeCount > 0 ? ('总结 · ' + sb.volumeCount + '卷') : '总结')));
    const sumCls = 'qb-sum' + (sb.leakCount > 0 ? ' warn' : ((sb.autoEnabled || sb.pendingCount >= sb.batchSize || sb.busy) ? ' active' : ''));
    const sumTitle = '打开剧情总结与防遗忘档案（已归档 ' + sb.volumeCount + ' 卷 · 已隐藏 ' + sb.hiddenCount + ' 楼 · 待总结 ' + sb.pendingCount + '/' + sb.batchSize + ' 楼）';

    body.innerHTML =
      '<div class="qb-bar" role="region" aria-label="Hemini 快捷调档与剧情总结">' +
        '<div class="qb-left">' +
          '<span class="qb-lbl">亲密挡位</span>' +
          '<div class="qb-seg" role="radiogroup" aria-label="亲密挡位 0 到 3">' + lvBtns + '</div>' +
          '<span class="qb-sep" aria-hidden="true"></span>' +
          '<button type="button" class="' + bdsmCls + '" aria-pressed="' + (bdsm ? 'true' : 'false') + '" data-qb="bdsm" title="' + bdsmTitle + '"' + (dis ? ' disabled' : '') + '>BDSM</button>' +
          '<span class="qb-sep" aria-hidden="true"></span>' +
          '<button type="button" class="' + sumCls + '" data-qb="summary" title="' + esc(sumTitle) + '">' + esc(sumLabel) + '</button>' +
          (qbMsg ? '<span class="qb-msg">' + esc(qbMsg) + '</span>' : '') +
        '</div>' +
        '<div class="qb-right">' +
          QB_GEAR_BTN +
          '<button type="button" class="qb-act" data-qb="fold" title="收起底栏" aria-label="收起底栏">' + QB_ICON_EYE + '</button>' +
        '</div>' +
      '</div>';
  }

  async function applyQuickChange(nextLevel, nextBdsm, flashText) {
    if (qbBusy) return;
    qbBusy = true;
    render();
    try {
      const liveEnv = await adapter.load();
      if (!liveEnv || !liveEnv.isHemini || !liveEnv.canWritePrompts) {
        setFlash('当前非 Hemini 预设');
        return;
      }
      const nextP = { ...liveEnv.prompts };
      applyR18Level(nextP, nextLevel, nextBdsm);
      const diff = {};
      for (const id of ['hemini_r18_base', 'hemini_r18_gear_1_slow', 'hemini_r18_gear_2_conquest', 'hemini_r18_gear_3_wild', 'hemini_r18_bdsm']) {
        if (!!nextP[id] !== !!liveEnv.prompts[id]) diff[id] = !!nextP[id];
      }
      if (Object.keys(diff).length) {
        await adapter.save(liveEnv, diff, {}, {});
      }
      qbState = { level: nextLevel, bdsm: nextBdsm, canWrite: true, isHemini: true };
      setFlash(flashText);
    } catch (err) {
      setFlash('保存失败');
    } finally {
      qbBusy = false;
      render();
    }
  }

  function ensureHostAttached(slot) {
    if (!qbHost) {
      const stale = D.getElementById(QUICKBAR_HOST_ID);
      if (stale) stale.remove();
      qbHost = D.createElement('div');
      qbHost.id = QUICKBAR_HOST_ID;
      qbRoot = qbHost.attachShadow({ mode: 'open' });
      const st = D.createElement('style');
      st.textContent = QUICKBAR_CSS;
      const wrap = D.createElement('div');
      wrap.id = 'qb-wrap';
      qbRoot.append(st, wrap);
      qbRoot.addEventListener('click', e => {
        const btn = e.target && e.target.closest ? e.target.closest('[data-qb]') : null;
        if (!btn || btn.disabled) return;
        const act = btn.getAttribute('data-qb') || '';
        if (act === 'fold') { writeQuickBarFold(true); render(); return; }
        if (act === 'unfold') { writeQuickBarFold(false); render(); return; }
        if (act === 'panel') { togglePanel(); return; }
        if (act === 'summary') { summaryEngine.openModal(); return; }
        if (act.startsWith('lv|')) {
          const n = Number(act.slice(3));
          const b = readBdsmPref();
          const msg = n === 0 ? '已切回 0 档 · 下轮生效' : (n === 3 ? ('已切 3 档' + (b ? '（含 BDSM）' : '（已剔除 BDSM）')) : ('已切 ' + n + ' 档 · 下轮生效'));
          applyQuickChange(n, b, msg);
          return;
        }
        if (act === 'bdsm') {
          const nextB = !qbState.bdsm;
          writeBdsmPref(nextB);
          if (qbState.level === 3) {
            applyQuickChange(3, nextB, nextB ? '3 档已启用 BDSM' : '已从 3 档剔除 BDSM');
          } else {
            qbState.bdsm = nextB;
            setFlash(nextB ? 'BDSM 偏好：开（3 档生效）' : 'BDSM 偏好：关（3 档已剔除）');
          }
        }
      });
    }
    if (slot.text && slot.block && slot.text.parentNode === slot.block) {
      if (qbHost.parentNode !== slot.block || qbHost.previousElementSibling !== slot.text) {
        slot.text.insertAdjacentElement('afterend', qbHost);
      }
    } else if (slot.block) {
      if (qbHost.parentNode !== slot.block) slot.block.appendChild(qbHost);
    } else if (slot.mes) {
      if (qbHost.parentNode !== slot.mes) slot.mes.appendChild(qbHost);
    }
  }

  async function sync() {
    if (runtimeDisposed) return;
    const slot = findLatestAiContainer();
    if (!slot) { unmount(); return; }
    try {
      const liveEnv = await adapter.load();
      if (runtimeDisposed) return;
      if (!liveEnv || !liveEnv.isHemini) { unmount(); return; }
      const lv = quickR18Level(liveEnv.prompts);
      const bdsm = lv === 3 ? !!liveEnv.prompts.hemini_r18_bdsm : readBdsmPref();
      qbState = { level: lv, bdsm, canWrite: !!liveEnv.canWritePrompts, isHemini: true };
      ensureHostAttached(slot);
      render();
    } catch { }
  }

  function scheduleSync() {
    if (syncQueued || runtimeDisposed) return;
    syncQueued = true;
    setTimeout(() => {
      syncQueued = false;
      sync();
    }, 80);
  }

  function start() {
    const bindChat = () => {
      const chat = D.getElementById('chat');
      if (!chat || typeof W.MutationObserver !== 'function') return false;
      if (chatObs) chatObs.disconnect();
      chatObs = new W.MutationObserver(() => scheduleSync());
      chatObs.observe(chat, { childList: true });
      cleanupFns.push(() => { if (chatObs) { chatObs.disconnect(); chatObs = null; } });
      scheduleSync();
      return true;
    };
    if (!bindChat() && D.body && typeof W.MutationObserver === 'function') {
      const bodyObs = new W.MutationObserver(() => {
        if (runtimeDisposed || bindChat()) bodyObs.disconnect();
      });
      bodyObs.observe(D.body, { childList: true, subtree: true });
      cleanupFns.push(() => bodyObs.disconnect());
    }
    try {
      const ctx = W.SillyTavern && typeof W.SillyTavern.getContext === 'function' ? pocket.context(W.SillyTavern.getContext()) : null;
      const es = ctx && ctx.eventSource;
      const et = ctx && ctx.eventTypes;
      if (es && typeof es.on === 'function' && et) {
        const evs = [et.CHARACTER_MESSAGE_RENDERED, et.CHAT_CHANGED, et.MESSAGE_SWIPED, et.MESSAGE_DELETED, et.OAI_PRESET_CHANGED_AFTER].filter(Boolean);
        for (const ev of evs) {
          es.on(ev, scheduleSync);
          cleanupFns.push(() => { try { es.removeListener && es.removeListener(ev, scheduleSync); } catch { } });
        }
      }
    } catch { }
    cleanupFns.push(() => {
      if (qbMsgTimer) { try { clearTimeout(qbMsgTimer); } catch { } qbMsgTimer = null; }
      unmount();
    });
  }

  return { start, sync, unmount, renderOnly: render, flash: setFlash };
})();
// Pocket uses its own header buttons.
// 生命周期回收：切预设、禁用脚本或页面卸载时彻底移除按钮监听、菜单项与弹窗
try {
  SCRIPT_W.addEventListener('pagehide', disposeRuntime);

  cleanupFns.push(() => {
    SCRIPT_W.removeEventListener('pagehide', disposeRuntime);
    SCRIPT_W.removeEventListener('unload', disposeRuntime);
  });
  if (SCRIPT_W !== W) {
    W.addEventListener('pagehide', disposeRuntime);
    cleanupFns.push(() => W.removeEventListener('pagehide', disposeRuntime));
    const frameEl = SCRIPT_W.frameElement;
    if (frameEl && frameEl.parentNode && typeof W.MutationObserver === 'function') {
      const fObs = new W.MutationObserver(() => {
        if (!frameEl.isConnected) disposeRuntime();
      });
      fObs.observe(frameEl.parentNode, { childList: true });
      cleanupFns.push(() => fObs.disconnect());
    }
  }
} catch { }


// 三个面板共用。只在下面还有内容时显示边缘提示，滚到底就让出最后一行。
function watchHeminiScroll(dialog) {
  if (!W.requestAnimationFrame || !W.ResizeObserver || !W.MutationObserver) return;
  const body = dialog.querySelector('.detail');
  if (!body) return;
  let frame = 0;
  function schedule() {
    if (!frame) frame = W.requestAnimationFrame(() => {
      frame = 0;
      body.toggleAttribute('data-more', body.scrollHeight - body.clientHeight - body.scrollTop > 2);
    });
  }
  const resize = new W.ResizeObserver(schedule);
  const edits = new W.MutationObserver(schedule);
  resize.observe(body);
  edits.observe(body, { childList: true, subtree: true });
  body.addEventListener('scroll', schedule, { passive: true });
  body.addEventListener('toggle', schedule, true);
  dialog.addEventListener('close', () => {
    resize.disconnect(); edits.disconnect();
    body.removeEventListener('scroll', schedule);
    body.removeEventListener('toggle', schedule, true);
    if (frame) W.cancelAnimationFrame(frame);
  }, { once: true });
  schedule();
}

// 行动选项只在最后一条角色消息上增强。酒馆已经渲染出的只读文字是降级路径。
// 面板模板在构建时固定，绝不把聊天正文拼到 HTML、脚本、属性或选择器里。
function mountHeminiOptions(source, raw, live) {
  const key = 'hemini-option-mode';
  const stamps = { send: '已发送', replace: '已填入', append: '已追加' };
  const kinds = ['稳妥', '博弈', '大胆'];
  const clean = value => value.replace(/\x60{3}(?:html)?|~{3}/gi, '')
    .replace(/<br\s*\/?>/gi, ' ').replace(/<[^<>]*>/g, '').replace(/\s+/g, ' ').trim();
  const block = [...raw.matchAll(/<options(?=[\s>])[^<>]*>([\s\S]*?)<\/options\s*>/gi)].at(-1)?.[1];
  if (!block || block.length > 16384 || /<(?:script|style|iframe|object|embed|svg|img|audio|video)(?=[\s/>])/i.test(block)) return;
  let items = [...block.matchAll(/<option(?=[\s>])[^<>]*>([\s\S]*?)<\/option\s*>/gi)].map(m => clean(m[1])).filter(Boolean);
  if (!items.length) items = block.split(/\r?\n/).map(s => clean(s).replace(/^(?:[-•·]|\d+[.)、．])\s*/, '')).filter(Boolean);
  if (!items.length || items.length > 24 || items.some(s => s.length > 1024)) return;

  const host = D.createElement('div'), root = host.attachShadow({ mode: 'open' });
  host.setAttribute('data-hemini-deck', '');
  const template = D.createElement('template');
  template.innerHTML = "<style>:host{display:block;color:inherit;container-type:inline-size;--ink:var(--SmartThemeBodyColor,currentColor);--ink2:color-mix(in srgb,var(--ink) 80%,transparent);--ink3:color-mix(in srgb,var(--ink) 58%,transparent);--line:color-mix(in srgb,var(--ink) 12%,transparent);--line2:color-mix(in srgb,var(--ink) 22%,transparent);--brass:color-mix(in oklab,#c4903f 64%,var(--ink));--wash:color-mix(in srgb,var(--brass) 11%,transparent);--font:-apple-system,'PingFang SC','HarmonyOS Sans SC','Microsoft YaHei UI','Microsoft YaHei',sans-serif;--serif:'Songti SC','Noto Serif SC','Source Han Serif SC',STSong,serif;--num:Didot,'Bodoni 72','Bodoni MT',Cambria,'Times New Roman',serif;--ease:cubic-bezier(.22,1,.36,1)}.deck{padding:4px 0 6px;font-family:inherit;font-size:inherit;line-height:1.6;color:var(--ink);-webkit-font-smoothing:antialiased;text-autospace:normal}section,header,ol,li,button,span,p,h2{box-sizing:border-box}button{font:inherit;color:inherit}[hidden]{display:none!important}.head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line2)}.title{margin:0;padding:0 0 8px 1px;font-family:var(--serif);font-weight:600;font-size:.94em;line-height:1.4;letter-spacing:.14em;color:var(--ink2)}.modes{display:flex;margin-bottom:-1px}.mode{appearance:none;min-height:32px;padding:4px 9px 7px;border:0;border-bottom:2px solid transparent;background:none;font-size:.86em;line-height:1.4;letter-spacing:.06em;color:var(--ink3);cursor:pointer;transition:color .18s,border-color .18s}.mode:hover{color:var(--ink2)}.mode[aria-checked=true]{color:var(--ink);border-bottom-color:var(--brass)}.mode:focus-visible{outline:2px solid var(--ink);outline-offset:-2px}.list{margin:0;padding:0;list-style:none}.list li + li .opt{border-top:1px solid var(--line)}.opt{position:relative;width:100%;min-height:54px;display:grid;grid-template-columns:2.7em minmax(0,1fr) 1.6em;align-items:stretch;padding:0;border:0;background:transparent;text-align:left;cursor:pointer;transition:background-color .18s,opacity .25s}.no{display:grid;place-items:center;border-right:1px dashed var(--line2);font-family:var(--num);font-size:1.6em;line-height:1;font-variant-numeric:lining-nums;color:var(--ink3);transition:color .18s,border-color .18s}.body{display:flex;flex-direction:column;justify-content:center;gap:1px;min-width:0;padding:10px 4px 10px 15px}.kind{font-family:var(--serif);font-weight:600;font-size:.84em;line-height:1.4;letter-spacing:.1em;color:var(--ink3)}.kind:empty{display:none}.kind[data-lv]::after{content:'';display:inline-block;width:13px;height:7px;margin-left:.6em;vertical-align:0;--c1:var(--line2);--c2:var(--line2);--c3:var(--line2);background:linear-gradient(var(--c1),var(--c1)) 0 100% / 3px 3px no-repeat,linear-gradient(var(--c2),var(--c2)) 5px 100% / 3px 5px no-repeat,linear-gradient(var(--c3),var(--c3)) 10px 100% / 3px 7px no-repeat}.kind[data-lv='1']::after{--c1:var(--brass)}.kind[data-lv='2']::after{--c1:var(--brass);--c2:var(--brass)}.kind[data-lv='3']::after{--c1:var(--brass);--c2:var(--brass);--c3:var(--brass)}.text{font-size:1em;line-height:1.62;letter-spacing:.02em;white-space:nowrap;overflow:hidden}.text.wrap{white-space:normal;overflow-wrap:anywhere}.go{align-self:center;justify-self:center;width:8px;height:8px;border-top:1.5px solid currentColor;border-right:1.5px solid currentColor;color:var(--brass);opacity:0;transform:translateX(-5px) rotate(45deg);transition:opacity .18s,transform .25s var(--ease)}.stamp{position:absolute;right:1.9em;top:50%;padding:0 .5em;border:1.5px solid var(--brass);font-family:var(--serif);font-weight:600;font-size:.84em;line-height:1.6;letter-spacing:.12em;color:var(--brass);background:color-mix(in srgb,var(--brass) 6%,transparent);opacity:0;transform:translateY(-50%) rotate(-6deg);pointer-events:none}.opt:hover{background:linear-gradient(to right,var(--wash),transparent 88%)}.opt:hover .no{color:var(--brass);border-right-color:var(--brass)}.opt:hover .go{opacity:1;transform:translateX(0) rotate(45deg)}.opt:active{transform:translateY(1px)}.opt:focus-visible{outline:2px solid var(--ink);outline-offset:-2px}.opt.picked{grid-template-columns:2.7em minmax(0,1fr) 4.3em;background:linear-gradient(to right,var(--wash),transparent 88%)}.opt.picked .no{color:var(--brass);border-right:2px solid var(--brass)}.opt.picked .stamp{position:static;align-self:center;justify-self:end;grid-area:1/3;margin-top:1.5em;white-space:nowrap;opacity:1;animation:thunk .34s cubic-bezier(.2,1.5,.4,1) both}.opt.picked .go{display:none}.deck.locked .opt{cursor:default}.deck.locked .opt:not(.picked){opacity:.42}.deck.locked .opt:not(.picked):hover{background:transparent}.deck.locked .opt:not(.picked):hover .no{color:var(--ink3);border-right-color:var(--line2)}.deck.locked .opt:not(.picked):hover .go{opacity:0}.note{margin:6px 0 0;padding-left:1px;font-size:.86em;letter-spacing:.04em;color:var(--ink3)}.note.err{color:color-mix(in oklab,#d0455e 70%,var(--ink))}@keyframes thunk{0%{opacity:0;transform:translateY(-50%) rotate(-14deg) scale(1.5)}100%{opacity:1;transform:translateY(-50%) rotate(-6deg) scale(1)} }@container (max-width:380px){.opt{grid-template-columns:2.2em minmax(0,1fr) 0}.go{display:none}.body{padding:10px 8px 10px 11px}.stamp{right:.6em}.mode{padding-left:7px;padding-right:7px} }@media (prefers-reduced-motion:reduce){.opt,.no,.go,.mode{transition:none}.opt.picked .stamp{animation:none} }</style>\n<section class=\"deck\" id=\"deck\" aria-label=\"下一步的选项\">\n  <header class=\"head\">\n    <h2 class=\"title\">下一步</h2>\n    <div class=\"modes\" role=\"radiogroup\" aria-label=\"点选之后\">\n      <button type=\"button\" class=\"mode\" role=\"radio\" data-mode=\"send\" title=\"点一下就直接发送\">发送</button>\n      <button type=\"button\" class=\"mode\" role=\"radio\" data-mode=\"replace\" title=\"写进输入框、替换原有文字，改完自己发\">填入</button>\n      <button type=\"button\" class=\"mode\" role=\"radio\" data-mode=\"append\" title=\"接在输入框已有文字后面\">追加</button>\n    </div>\n  </header>\n  <ol class=\"list\" id=\"list\"></ol>\n  <p class=\"note\" id=\"note\" role=\"status\" hidden></p>\n</section>";
  root.appendChild(template.content.cloneNode(true));
  const deck = root.querySelector('.deck'), list = root.querySelector('.list'), note = root.querySelector('.note');
  const modes = [...root.querySelectorAll('.mode')];
  let mode = 'send', sent = false, resize, frame;
  try {
    const stored = W.localStorage.getItem(key);
    if (Object.hasOwn(stamps, stored)) mode = stored;
  } catch { }
  function sync() {
    for (const button of modes) {
      const checked = button.dataset.mode === mode;
      button.setAttribute('aria-checked', String(checked));
      button.tabIndex = checked ? 0 : -1;
    }
  }
  function say(text, err = false) {
    note.hidden = !text;
    note.textContent = text;
    note.classList.toggle('err', err);
  }
  function fitText() {
    const labels = [...list.querySelectorAll('.text')];
    for (const el of labels) { el.style.fontSize = ''; el.classList.remove('wrap'); }
    const ratios = labels.map(el => el.clientWidth / Math.max(1, el.scrollWidth));
    labels.forEach((el,i) => {
      if (ratios[i] >= 1) return;
      if (ratios[i] < .8) el.classList.add('wrap');
      else el.style.fontSize = Math.floor(ratios[i] * 100) / 100 + 'em';
    });
  }
  function choose(button) {
    if (sent || !live() || !host.isConnected) return;
    const text = items[Number(button.dataset.index)];
    const ta = D.getElementById('send_textarea'), send = D.getElementById('send_but');
    if (!ta || ta.disabled || ta.readOnly) return say('输入框暂不可用，可以手动复制这条选项。', true);
    const cur = ta.value;
    if (mode === 'send') {
      if (cur.trim()) return say('已保留输入框里的草稿。可以选择「追加」或「填入」。');
      if (!send || send.disabled || D.getElementById('mes_stop')?.offsetParent) return say('请等本轮结束后再发送。');
      if (/^\s*\/|[{]{2}|<%/.test(text)) return say('选项里有命令或模板，请先填入并检查。', true);
    }
    const next = mode === 'append' ? cur + (cur && !cur.endsWith('\n') ? '\n' : '') + text : text;
    ta.value = next;
    for (const name of ['input', 'change']) ta.dispatchEvent(new W.Event(name, { bubbles: true }));
    if (ta.value !== next || !live()) return;
    for (const b of list.querySelectorAll('.opt')) {
      b.classList.toggle('picked', b === button);
      b.querySelector('.stamp').textContent = b === button ? stamps[mode] : '';
    }
    fitText();
    if (mode !== 'send') {
      ta.focus();
      say(mode === 'append' ? '已接在输入框末尾。' : '已填入，可以改完再发。');
      return;
    }
    sent = true;
    deck.classList.add('locked');
    say('');
    send.click();
  }
  function setMode(b) {
    mode = b.dataset.mode;
    sync(); say('');
    try { W.localStorage.setItem(key, mode); } catch { }
  }
  for (const [i,text] of items.entries()) {
    const li = D.createElement('li'), btn = D.createElement('button');
    btn.type = 'button'; btn.className = 'opt'; btn.dataset.index = String(i);
    btn.innerHTML = '<span class="no"></span><span class="body"><span class="kind"></span><span class="text"></span></span><span class="go" aria-hidden="true"></span><span class="stamp" aria-hidden="true"></span>';
    btn.querySelector('.no').textContent = String(i + 1);
    btn.querySelector('.text').textContent = text;
    if (items.length === 3) {
      const kind = btn.querySelector('.kind');
      kind.textContent = kinds[i]; kind.dataset.lv = String(i + 1);
    }
    li.appendChild(btn); list.appendChild(li);
  }
  sync();
  deck.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!e.isTrusted || !b) return;
    if (b.classList.contains('mode')) setMode(b);
    else if (b.classList.contains('opt')) choose(b);
  });
  // 只在选项内部有焦点时响应数字，不占用酒馆快捷键或输入框。
  deck.addEventListener('keydown', e => {
    if (!e.isTrusted || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return;
    const i = modes.indexOf(e.target);
    if (i !== -1 && /^Arrow(Left|Right|Up|Down)$/.test(e.key)) {
      e.preventDefault(); e.stopPropagation();
      const next = modes[(i + (/Left|Up/.test(e.key) ? -1 : 1) + modes.length) % modes.length];
      setMode(next); next.focus();
    } else if (/^[1-9]$/.test(e.key) && Number(e.key) <= items.length) {
      e.preventDefault(); e.stopPropagation();
      choose(list.querySelectorAll('.opt')[Number(e.key) - 1]);
    }
  });
  source.after(host);
  const restore = () => {
    resize?.disconnect();
    if (frame) W.cancelAnimationFrame(frame);
    host.remove();
    source.hidden = false;
  };
  try {
    source.hidden = true;
    fitText();
    if (W.ResizeObserver) {
      let width = list.clientWidth;
      resize = new W.ResizeObserver(() => {
        if (width === list.clientWidth || frame) return;
        width = list.clientWidth;
        frame = W.requestAnimationFrame(() => { frame = null; fitText(); });
      });
      resize.observe(deck);
    }
    return { host, restore };
  } catch { restore(); }
}

(() => {
  let mounted, pending, observer;
  const release = () => { mounted?.restore(); mounted = null; };
  const available = ctx => !runtimeDisposed && ctx?.mainApi === 'openai' &&
    CORE_SIGNATURE_IDS.every(id => ctx.chatCompletionSettings?.prompts?.some(p => p?.identifier === id));
  const optionSelector = '.custom-hm-options[data-hemini-options="1"]';
  const displayCopy = body => body?.classList.contains('hidden!') &&
    body.parentElement?.querySelector(':scope > .TH-streaming:not([hidden])');
  // 切预设后 ST 可能只更新规则，屏幕上仍是上一版已经渲染的整页代码。
  // 只接替能和本楼原文、旧版完整静态模板同时对上的独立块，不重绘整楼或执行旧代码。
  function recoverLegacy(body, raw, ctx, floor) {
    const codes = body?.querySelectorAll(':scope > pre > code');
    if (!codes?.length || raw.includes('hemini-option-mode')) return;
    const s = ctx.chatCompletionSettings, ext = ctx.extensionSettings;
    const id = REGEX_DEFS.find(d => d.matchName === '引导行动选项面板')?.id;
    if (!id || !ext?.preset_allowed_regex?.openai?.includes(s.preset_settings_openai) ||
        ext.disabledExtensions?.includes('regex') || !s.extensions?.regex_scripts?.some(r =>
          r?.id === id && !r.disabled && r.enabled !== false && r.replaceString?.includes('data-hemini-options'))) return;
    const blocks = raw.replace(/\r\n?/g, '\n').match(/<options(?=[\s>])[^<>]*>[\s\S]*?<\/options\s*>/gi);
    if (blocks?.length !== 1 || blocks[0].length > 16384) return;
    for (const code of codes) {
      const html = code.textContent.trim();
      if (html.length !== 12978 - 2 + blocks[0].length || !html.startsWith('<!DOCTYPE html>')) continue;
      const at = html.indexOf(blocks[0]);
      if (at < 0 || heminiStamp(html.slice(0, at) + '$1' + html.slice(at + blocks[0].length)) !== '12978.801677927.411329311') continue;
      const source = D.createElement('div');
      source.className = 'custom-hm-options';
      source.setAttribute('data-hemini-options', '1');
      source.textContent = blocks[0].replace(/<[^<>]*>/g, ' ').trim();
      code.parentElement.replaceWith(source);
      // 酒馆助手可能还在显示旧 iframe。仅在这一楼只有旧选项 iframe 时请求助手收回它。
      // 不触发收件、编辑或变量结算事件，也不重新装载同楼的其他前端。
      const mirror = displayCopy(body);
      if (mirror && mirror.querySelectorAll('iframe').length === 1 &&
          mirror.querySelector('iframe[srcdoc*="hemini-option-mode"]') && !body.querySelector('iframe,.TH-render')) {
        Promise.resolve(ctx.eventSource.emit('TH_REQUEST_RENDER_MESSAGE', floor)).then(schedule, schedule);
      }
      return source;
    }
  }
  // 其他插件可能只替换 .mes_text，酒馆助手只观察整楼替换。仅在同一楼的
  // 已渲染卡片变回完全相同的代码块时，请助手重新绘制一次。新代码不处理。
  let repairTimer;
  function recoverCard(change) {
    const body=change.target;
    if (!body.matches?.('.mes.last_mes > .mes_block > .mes_text') || !change.removedNodes.length) return;
    const old=[...change.removedNodes].filter(n=>n.matches?.('.TH-render') && n.querySelector('iframe'));
    if (!old.length || old.length>8 || !body.querySelector(':scope > pre')) return;
    const ctx=adapter.getST(), chat=ctx?.chat, id=chat?.length-1, m=chat?.[id], raw=m?.mes;
    if (!m || id<1 || m.is_user || m.is_system || typeof raw!=='string' || !/<StatusPlaceHolderImpl\s*\/>/i.test(raw) ||
        /\x60{3}|~~~|<!doctype|<html\b/i.test(raw)) return;
    const prior=old.map(n=>n.querySelector('pre code')?.textContent);
    clearTimeout(repairTimer);
    repairTimer=setTimeout(()=>{
      try {
        const live=adapter.getST(), ext=live?.extensionSettings, render=ext?.tavern_helper?.render;
        const row=body.closest('.mes.last_mes');
        if (!body.isConnected || row?.getAttribute('mesid')!==String(id) || !available(live) ||
            live.chat!==chat || chat.length!==id+1 || chat[id]!==m || raw!==m.mes ||
            !externalProtocol?.getConfig?.().formatRepair || !render?.enabled || render.allow_streaming!==false ||
            !ext.character_allowed_regex?.includes(live.characters?.[live.characterId]?.avatar) ||
            ext.disabledExtensions?.includes('regex') || row.querySelector('iframe,.TH-render,.TH-streaming,.edit_textarea') ||
            (live.streamingProcessor && !live.streamingProcessor.isFinished)) return;
        const blocks=[...row.querySelectorAll('pre')];
        if (blocks.length!==prior.length || blocks.some((n,i)=>n.parentNode!==body || !prior[i] ||
            n.querySelector('code')?.textContent!==prior[i])) return;
        Promise.resolve(live.eventSource.emit('TH_REQUEST_RENDER_MESSAGE',id)).then(schedule,schedule);
      } catch { /* 助手未加载时保留原样。 */ }
    },220);
  }
  function update() {
    pending = null;
    try {
      const ctx = adapter.getST(), chat = ctx?.chat, id = chat?.length - 1, m = chat?.[id];
      if (!available(ctx) || !m || m.is_user || m.is_system || typeof m.mes !== 'string' || m.mes.length > 256000 ||
          !/<options(?=[\s>])/i.test(m.mes)) return release();
      const raw = m.mes, choice = m.swipe_id;
      const body = D.querySelector('#chat .mes[mesid="' + id + '"] > .mes_block > .mes_text');
      const sources = body?.querySelectorAll(optionSelector);
      const original = sources?.length === 1 ? sources[0] : !sources?.length ? recoverLegacy(body, raw, ctx, id) : null;
      if (!original) return release();
      // 卡片另有前端时，助手可能以可见副本代替整条原文。只增强其中与本楼选项一致的节点。
      const mirror = displayCopy(body);
      const copies = mirror && mirror.querySelectorAll(optionSelector);
      const source = !mirror ? original : copies.length === 1 && copies[0].textContent === original.textContent ? copies[0] : null;
      if (!source || source.closest('pre,code,details,[data-hemini-deck]')) return release();
      if (mounted?.source === source && mounted.host.isConnected && mounted.live()) return;
      release();
      const live = () => {
        const current = adapter.getST();
        return available(current) && current.chat === chat && chat.length === id + 1 && chat[id] === m &&
          raw === m.mes && choice === m.swipe_id && original.isConnected && source.isConnected &&
          source.closest('.mes')?.getAttribute('mesid') === String(id);
      };
      const parsed = externalProtocol?.getConfig?.().formatRepair ? HeminiDisplay.boundaries(raw) : raw;
      const view = mountHeminiOptions(source, parsed, live);
      if (view) mounted = { ...view, source, live };
    } catch { release(); }
  }
  function schedule() {
    if (!pending && !runtimeDisposed) pending = setTimeout(update, 0);
  }
  const ctx = adapter.getST(), es = ctx?.eventSource;
  if (es?.on && (es.removeListener || es.off)) {
    for (const name of ['APP_READY','CHAT_CHANGED','MORE_MESSAGES_LOADED','CHAT_LOADED','MAIN_API_CHANGED',
      'OAI_PRESET_CHANGED_AFTER','CHARACTER_MESSAGE_RENDERED','USER_MESSAGE_RENDERED','MESSAGE_UPDATED',
      'MESSAGE_SWIPED','MESSAGE_EDITED','MESSAGE_DELETED','GENERATION_STOPPED','GENERATION_ENDED']) {
      const event = ctx.eventTypes?.[name];
      if (!event) continue;
      es.on(event, schedule);
      cleanupFns.push(() => (es.removeListener || es.off).call(es, event, schedule));
    }
  }
  // 只复查被移除的面板或最后一楼助手显示副本的增减。普通逐字输出不用重复扫描选项。
  const chat = D.getElementById('chat');
  if (W.MutationObserver && chat) {
    observer = new W.MutationObserver(changes => {
      for (const change of changes) recoverCard(change);
      if (mounted && (!mounted.host.isConnected || !mounted.source.isConnected)) return schedule();
      for (const change of changes) {
        if (!change.target.matches?.('.mes.last_mes > .mes_block,.mes.last_mes .TH-streaming')) continue;
        for (const node of [...change.addedNodes, ...change.removedNodes]) {
          if (node.matches?.('.TH-streaming') || node.querySelector?.(optionSelector)) return schedule();
        }
      }
    });
    observer.observe(chat, { childList: true, subtree: true });
  }
  cleanupFns.push(() => { clearTimeout(pending); clearTimeout(repairTimer); observer?.disconnect(); release(); });
  schedule();
})();

// 酒馆原生思考是 .mes_text 的同级节点。全页只挂一条样式，切预设时撤下。
// 不改聊天。酒馆把五栏从正文移到「已解析」区时，只补一份显示，不复用模型原生记录。
const nativeReasoningView = (() => {
  const key = 'hemini-hide-native-reasoning-v1';
  const title = '隐藏酒馆原生思考';
  const ready = 'details.mes_reasoning_details[data-type="parsed"][data-state="done"][data-has-content="true"]';
  const marker = '[data-hemini-parsed-slate]';
  const owned = new WeakSet();
  let hidden = true, style, template;
  try { hidden = W.localStorage.getItem(key) !== '0'; } catch { }

  function available() {
    const ctx = adapter.getST(), prompts = ctx?.chatCompletionSettings?.prompts;
    return !runtimeDisposed && ctx?.mainApi === 'openai' && Array.isArray(prompts) &&
      CORE_SIGNATURE_IDS.every(id => prompts.some(p => p?.identifier === id));
  }
  function canFold(ctx) {
    const s = ctx.chatCompletionSettings, ext = ctx.extensionSettings, rx = s.extensions?.regex_scripts;
    if (ext?.disabledExtensions?.includes('regex') || !ext?.preset_allowed_regex?.openai?.includes(s.preset_settings_openai) ||
        !Array.isArray(rx)) return false;
    const enabled = id => rx.some(r => r?.id === id && !r.disabled && r.enabled !== false);
    return enabled(RX_COT_FOLD) && !enabled(RX_COT_HIDE) &&
      ['界面样式表', '思维链分栏'].every(name => enabled(REGEX_DEFS.find(d => d.matchName === name)?.id));
  }
  function fields(box, ctx) {
    const block = box.closest('.mes_block'), id = Number(block?.parentElement?.getAttribute('mesid'));
    const msg = ctx.chat?.[id];
    if (!msg || msg.is_user || msg.is_system || msg.extra?.reasoning_type !== 'parsed' ||
        !box.matches(ready) || block.querySelector('.mes_text .custom-hm-slate') || !canFold(ctx)) return;
    const content = box.querySelector('.mes_reasoning');
    if (!content || content.querySelector('style,script,[hidden],[style],iframe,pre,code,details')) return;
    const text = content.textContent.trim();
    if (!text || text.length > 8192 || !text.startsWith('【')) return;
    const parts = text.split(/^[ \t　]*【\s*([^【】\r\n]{1,10}?)\s*】/gm);
    if (parts.length !== 11 || parts[0] || parts.filter((_, i) => i % 2).join() !== '局势,因果,黑箱,活人,镜头') return;
    const values = [2, 4, 6, 8, 10].map(i => parts[i].trim());
    if (values.every(Boolean)) return values;
  }
  function remove(node) {
    if (owned.has(node)) node.remove();
  }
  function restore(block) {
    const prev = block.querySelector(':scope > ' + marker);
    const box = block.querySelector(':scope > ' + ready);
    const values = box && fields(box, adapter.getST());
    if (!values) { remove(prev); return; }
    if (prev && owned.has(prev) && prev.previousElementSibling === box &&
        [...prev.shadowRoot.querySelectorAll('.hm-txt')].every((el, i) => el.textContent === values[i])) return;
    remove(prev);
    if (!template) {
      template = D.createElement('template');
      // HTML 只有构建时生成的固定空模板，消息里的文字只能写入 textContent。
      template.innerHTML = "<style>.hm-clock,.hm-slate,.hm-vo,.hm-log,.hm-past{--hm-ink:var(--SmartThemeBodyColor,currentColor);--hm-ink2:color-mix(in srgb,var(--hm-ink) 80%,transparent);--hm-ink3:color-mix(in srgb,var(--hm-ink) 60%,transparent);--hm-line:color-mix(in srgb,var(--hm-ink) 12%,transparent);--hm-line2:color-mix(in srgb,var(--hm-ink) 22%,transparent);--hm-line3:color-mix(in srgb,var(--hm-ink) 40%,transparent);--hm-brass:color-mix(in oklab,#c4903f 64%,var(--hm-ink));--hm-wash:color-mix(in srgb,var(--hm-brass) 9%,transparent);--hm-serif:'Songti SC','Noto Serif SC','Source Han Serif SC','Noto Serif CJK SC',STSong,serif;--hm-kai:'Kaiti SC',STKaiti,KaiTi,BiauKai,'AR PL UKai CN',serif;--hm-num:Didot,'Bodoni 72','Bodoni MT',Cambria,'Times New Roman',serif;--hm-ease:cubic-bezier(.22,1,.36,1);font-weight:400;color:var(--hm-ink);text-shadow:none;box-sizing:border-box}.hm-clock :not(style),.hm-slate :not(style),.hm-vo :not(style),.hm-log :not(style),.hm-past :not(style){text-shadow:none;box-sizing:border-box}.hm-slate q,.hm-vo q,.hm-vo em,.hm-vo i,.hm-log q,.hm-past q{color:inherit;font-weight:inherit}.hm-slate{margin:0 0 1.15em;font-size:.94em}.hm-sl-sum{display:flex;align-items:center;gap:1em;min-height:2.6em;padding:.2em 0 .55em;list-style:none;cursor:pointer;user-select:none;color:var(--hm-ink3)}.hm-sl-sum::-webkit-details-marker{display:none}.hm-sl-sum::marker{content:''}.hm-sl-l,.hm-sl-r{flex:1;height:7px;transition:opacity .18s;opacity:.85}.hm-sl-l{background:repeating-linear-gradient(to left,var(--hm-line3) 0 1px,transparent 1px 6px) 100% 100% / 31px 5px no-repeat,linear-gradient(var(--hm-line3),var(--hm-line3)) 100% 0 / 1px 7px no-repeat,linear-gradient(to right,transparent,var(--hm-line2) 75%) 0 100% / 100% 1px no-repeat}.hm-sl-r{background:repeating-linear-gradient(to right,var(--hm-line3) 0 1px,transparent 1px 6px) 0 100% / 31px 5px no-repeat,linear-gradient(var(--hm-line3),var(--hm-line3)) 0 0 / 1px 7px no-repeat,linear-gradient(to left,transparent,var(--hm-line2) 75%) 0 100% / 100% 1px no-repeat}.hm-sl-name{position:relative;padding-left:.32em;font-family:var(--hm-serif);font-weight:600;font-size:.96em;line-height:1.6;letter-spacing:.32em;white-space:nowrap;color:var(--hm-ink2);transition:color .18s}.hm-sl-mark{position:absolute;left:50%;bottom:-.5em;width:.4em;height:.4em;margin-left:-.2em;border-right:1.5px solid var(--hm-brass);border-bottom:1.5px solid var(--hm-brass);transform:rotate(45deg);transition:transform .25s var(--hm-ease)}.hm-slate[open] .hm-sl-mark{transform:translateY(.22em) rotate(225deg)}.hm-sl-sum:hover .hm-sl-name,.hm-sl-sum:focus-visible .hm-sl-name{color:var(--hm-ink)}.hm-sl-sum:hover .hm-sl-l,.hm-sl-sum:hover .hm-sl-r{opacity:1}.hm-sl-sum:hover .hm-sl-mark{transform:translateY(.12em) rotate(45deg)}.hm-slate[open] .hm-sl-sum:hover .hm-sl-mark{transform:translateY(.1em) rotate(225deg)}.hm-sl-sum:focus-visible{outline:2px solid var(--hm-ink);outline-offset:2px}.hm-sl-body{padding:.15em 0 .5em;white-space:pre-line;font-size:.96em;line-height:1.75;color:var(--hm-ink2)}.hm-row{display:grid;grid-template-columns:2.4em minmax(0,1fr);gap:1.05em;padding:.62em 0;border-top:1px solid var(--hm-line);white-space:normal}.hm-row:first-child{border-top:0}.hm-key{font-family:var(--hm-serif);font-weight:600;font-size:.9em;line-height:1.95;letter-spacing:.1em;color:var(--hm-brass);white-space:nowrap}.hm-val{min-width:0;line-height:1.75;white-space:pre-line}.hm-row[data-k=黑箱]{cursor:pointer}.hm-row[data-k=黑箱] .hm-txt{padding:.06em .2em;background:repeating-linear-gradient(-45deg,var(--hm-line3) 0 1.5px,var(--hm-line2) 1.5px 5px);color:transparent;-webkit-box-decoration-break:clone;box-decoration-break:clone;transition:color .18s,background-color .18s}.hm-row[data-k=黑箱]:hover .hm-txt,.hm-row[data-k=黑箱]:active .hm-txt{background:var(--hm-line);color:var(--hm-ink)}@media (prefers-reduced-motion:reduce){.hm-sl-l,.hm-sl-r,.hm-sl-name,.hm-sl-mark,.hm-row[data-k=黑箱] .hm-txt,.hm-vo-dots,.hm-vo-veil .hm-vo-who,.hm-past-sum{transition:none}.hm-vo-veil .hm-vo-say,.hm-vo-dots i{animation:none}.hm-slate-live .hm-sl-mark{animation:none} }</style><div><details class=\"hm-slate\"><summary class=\"hm-sl-sum\"><i class=\"hm-sl-l\"></i><span class=\"hm-sl-name\">思维链<i class=\"hm-sl-mark\"></i></span><i class=\"hm-sl-r\"></i></summary><div class=\"hm-sl-body\"><span class=\"hm-row\" data-k=\"局势\"><b class=\"hm-key\">局势</b><span class=\"hm-val\"><span class=\"hm-txt\"></span></span></span><span class=\"hm-row\" data-k=\"因果\"><b class=\"hm-key\">因果</b><span class=\"hm-val\"><span class=\"hm-txt\"></span></span></span><span class=\"hm-row\" data-k=\"黑箱\"><b class=\"hm-key\">黑箱</b><span class=\"hm-val\"><span class=\"hm-txt\"></span></span></span><span class=\"hm-row\" data-k=\"活人\"><b class=\"hm-key\">活人</b><span class=\"hm-val\"><span class=\"hm-txt\"></span></span></span><span class=\"hm-row\" data-k=\"镜头\"><b class=\"hm-key\">镜头</b><span class=\"hm-val\"><span class=\"hm-txt\"></span></span></span></div></details></div>";
    }
    const host = D.createElement('div');
    owned.add(host);
    host.setAttribute('data-hemini-parsed-slate', '');
    const root = host.attachShadow({ mode: 'open' });
    root.appendChild(template.content.cloneNode(true));
    root.querySelectorAll('.hm-txt').forEach((el, i) => { el.textContent = values[i]; });
    box.after(host);
  }
  function clear() {
    style?.remove();
    D.querySelectorAll('#chat .mes > .mes_block > ' + marker).forEach(remove);
  }
  function sync() {
    try {
      if (!hidden || !available()) { clear(); return; }
      if (!style) {
        style = D.createElement('style');
        style.id = 'hemini-native-view';
        const scope = '#chat .mes > .mes_block > ';
        style.textContent = scope + 'details.mes_reasoning_details:not(:has(.reasoning_edit_textarea)),' +
          scope + marker + '{display:none}' + scope + ready + ':not(:has(.reasoning_edit_textarea)) + ' + marker + '{display:block}';
      }
      if (!style.parentNode) D.head?.appendChild(style);
      const nodes = D.querySelectorAll('#chat .mes > .mes_block > :is(' + ready + ',' + marker + ')');
      for (const block of new Set([...nodes].map(el => el.parentElement))) restore(block);
    } catch { clear(); }
  }
  function updateMessage(id) {
    if (!hidden || !style?.parentNode || !Number.isInteger(id)) return;
    try {
      const block = D.querySelector('#chat .mes[mesid="' + id + '"] > .mes_block');
      if (block) restore(block);
    } catch { /* 无法确认来源时保留宿主原样。 */ }
  }
  function toggle() {
    if (!available()) return;
    hidden = !hidden;
    sync();
    try { W.localStorage.setItem(key, hidden ? '1' : '0'); }
    catch { notifyPanelToast('浏览器限制存储，本次选择只在当前页面生效。', true); }
  }
  function row(locked) {
    if (!available()) return '';
    const desc = hidden
      ? '隐藏「思考中……」和酒馆原生记录，保留 Hemini 思维链。仅在本浏览器生效。'
      : '沿用酒馆的显示设置。能看到哪些记录取决于模型返回的内容。';
    return '<div class="set-row" data-setting="native"><div class="set-copy"><span class="set-title"><b>' + title +
      '</b><span class="tag">立即生效</span></span><small>' + desc + '</small></div>' +
      toggleSwitch('hideNativeReasoning', hidden, title, locked) + '</div>';
  }
  cleanupFns.push(clear);
  const ctx = adapter.getST(), es = ctx?.eventSource;
  if (es?.on && (es.removeListener || es.off)) {
    const on = (name, fn) => {
      const ev = ctx.eventTypes?.[name];
      if (!ev) return;
      es.on(ev, fn);
      cleanupFns.push(() => (es.removeListener || es.off).call(es, ev, fn));
    };
    for (const name of ['APP_READY', 'MAIN_API_CHANGED', 'OAI_PRESET_CHANGED_AFTER', 'CHAT_CHANGED', 'MORE_MESSAGES_LOADED']) on(name, sync);
    for (const name of ['CHARACTER_MESSAGE_RENDERED', 'MESSAGE_SWIPED', 'MESSAGE_UPDATED', 'MESSAGE_EDITED',
      'MESSAGE_REASONING_EDITED', 'MESSAGE_REASONING_DELETED']) on(name, updateMessage);
  }
  sync();
  return { row, toggle, sync, available };
})();

// 显示使用完整修复，其他模块只复用确定的缺尾边界。没有写入、生成或网络接口，原消息和候选均不动。
const HeminiDisplay = (() => {
  const owned = new WeakSet();
  const clock = /^<clock>[ \t]*[^|｜<>\n]{1,128}(?:[|｜][^|｜<>\n]{1,128}){3}[ \t]*$/i;
  const head = /^(\s*(?:【reply】\s*)?)<(think|thinking)>/i;
  const marker = /<\/?(?:now_plot|story_body|game|clock|scene_time|options|action|think|thinking)>/i;
  const unsafe = /<%|%>|{{|<\s*(?:!doctype|html|script|iframe|svg|style|pre|code|object|embed|textarea|details)\b|<!--|\x60{3}|~{3}/i;

  // 只解开整个结构块外的一对纯文本围栏。真实代码、示例和卡片自己的 HTML 不动。
  function unwrap(s) {
    const match = /^\s*\x60{3}(?:txt|text|plain(?:text)?|md|markdown)?[ \t]*\r?\n([\s\S]+)\r?\n\x60{3}\s*$/i.exec(s);
    if (!match) return s;
    const inner = match[1].trim(), tag = /^<(now_plot|story_body|game|clock|options|action)>/i.exec(inner)?.[1];
    if (!tag || !inner.toLowerCase().endsWith('</'+tag.toLowerCase()+'>') ||
        unsafe.test(inner) || /<(?!\/?(?:now_plot|story_body|game|clock|options|option|action)>)/i.test(inner)) return s;
    return inner;
  }

  function repair(raw, wrap = false) {
    if (typeof raw !== 'string' || !raw || raw.length > 96000 || !marker.test(raw)) return raw;
    let text = unwrap(raw);
    if (unsafe.test(text)) return raw;
    let prefix = '';
    const start = head.exec(text);
    if (start) {
      const rest = text.slice(start[0].length);
      const close = /<\/(?:think|thinking)>/i.exec(rest);
      if (close) {
        if (close[0].toLowerCase() !== '</'+start[2].toLowerCase()+'>') return raw;
        const end = start[0].length + close.index + close[0].length;
        prefix = text.slice(0,end); text = text.slice(end);
      } else {
        // 仅以独立行、成对的正文标记或四字段时间为界。无可靠锚点时留给原文查看。
        const m = /^[ \t]*(?:<(now_plot|story_body|game)>|<(clock|scene_time)>[^<>\r\n|｜]+(?:[|｜][^<>\r\n|｜]+){3}<\/\2>)/im.exec(rest);
        if (!m?.index || m.index>24000 || /<\/?(?:think|thinking|clock|scene_time|now_plot|story_body|game)>/i.test(rest.slice(0,m.index))) return raw;
        const boundary = m.index, after = rest.slice(boundary+m[0].length);
        if (!after.trim() || /<(?:clock|scene_time)>/i.test(after)) return raw;
        if (m[1]) {
          const end = /<\/(now_plot|story_body|game)>/i.exec(after);
          if (!end || end[1].toLowerCase()!==m[1].toLowerCase() || !after.slice(0,end.index).trim() ||
              /<(now_plot|story_body|game)>/i.test(after) ||
              !/^\s*(?:$|<(?:action|options|mind(?:_veil|_log)?|UpdateVariable|StatusPlaceHolderImpl|events|update|summary|status)(?=[\s/>]))/i.test(after.slice(end.index+end[0].length))) return raw;
        }
        prefix = start[0]+rest.slice(0,boundary)+'</'+start[2]+'>\n';
        text = rest.slice(boundary);
      }
    }
    if (/<\/?think(?:ing)?>/i.test(text)) return raw;
    // 尾部资料整段原样保留，不进入变量、状态栏和摘要内部做替换。
    const at = text.search(/<(?:UpdateVariable|StatusPlaceHolderImpl|events|update|summary|status)(?=[\s/>])/i);
    const tail = at < 0 ? '' : text.slice(at);
    if (/<\/(?:options|action|now_plot|story_body|game)>/i.test(tail)) return raw;
    let story = at < 0 ? text : text.slice(0,at);
    const first = /^(\s*)(<clock>[^\r\n<]{1,520})(?=\r?\n)/i.exec(story);
    if (first && clock.test(first[2]) && !/<\/clock>/i.test(story) && story.slice(first[0].length).trim())
      story = first[0]+'</clock>'+story.slice(first[0].length);

    const frames = [...story.matchAll(/<(\/?)(now_plot|game|story_body)>/gi)];
    const actions = [...story.matchAll(/<(\/?)(options|action)>/gi)];
    const lead = /^(\s*(?:<(clock|scene_time)>[^<>\r\n]{1,520}<\/\2>\s*)?)/i.exec(story)[0];
    const opt = actions[0];
    if (opt && !opt[1] && opt.index > 0 && actions.length === 1 && opt[2].toLowerCase()==='options') {
      const rest = story.slice(opt.index+opt[0].length);
      if (/^(?:\s*<option>[^<>]{1,1024}<\/option>){1,12}\s*$/i.test(rest))
        story = story.trimEnd()+'\n</options>'+story.slice(story.trimEnd().length);
    }
    // 如果卡片声明了 now_plot，时间栏和行动块同时给出边界时也能恢复整对缺失的外框。
    if (!frames.length && wrap && /<scene_time>/i.test(lead) && actions.length===2 &&
        !opt[1] && actions[1][1] && opt[2].toLowerCase()==='action' && actions[1][2].toLowerCase()==='action' &&
        !story.slice(actions[1].index+actions[1][0].length).trim()) {
      const body = story.slice(lead.length,opt.index);
      if (body.trim() && !/[<>]/.test(body))
        story = lead+'<now_plot>\n'+body.trim()+'\n</now_plot>\n'+story.slice(opt.index);
    } else if (frames.length && frames.length<=2) {
      const [open,close] = frames;
      const tag = open[2];
      const end = opt && !opt[1] ? opt.index : story.length;
      if (!open[1] && open.index===lead.length && open.index+open[0].length < end &&
          (!close || (close[1] && close[2].toLowerCase()===tag.toLowerCase() &&
            (opt?.[2].toLowerCase()==='options' || (wrap && tag.toLowerCase()==='now_plot')) &&
            close.index > end && !story.slice(close.index+close[0].length).trim() &&
            actions.length===2 && actions[1][1] && actions[1][2].toLowerCase()===opt[2].toLowerCase() &&
            !story.slice(actions[1].index+actions[1][0].length,close.index).trim()))) {
        const suffix = close ? story.slice(end,close.index)+story.slice(close.index+close[0].length) : story.slice(end);
        if (story.slice(open.index+open[0].length,end).trim())
          story = story.slice(0,end)+'</'+tag+'>'+(suffix || tail ? '\n':'')+suffix;
      } else if (frames.length===1 && open[1] && open.index>lead.length &&
          (wrap && tag.toLowerCase()==='now_plot' || lead.trim()) && !/[<>]/.test(story.slice(lead.length,open.index)))
        story = lead+'<'+tag+'>\n'+story.slice(lead.length);
    }
    return prefix+story+tail;
  }

  // 没有明确分隔时不推测哪一段是正文。只有原本整段被折叠时才给出手动查看入口。
  function offerOriginal(id, msg, text, enabled) {
    queueMicrotask(()=>{
      const same = () => !runtimeDisposed && enabled() && adapter.getST()?.chat?.[id]===msg && msg.mes===text;
      if (!same()) return;
      const box = D.querySelector('#chat .mes[mesid="'+id+'"] .mes_text .custom-hm-slate-live');
      if (!box || box.parentElement.querySelector('[data-hm-original]')) return;
      const fold = D.createElement('details'), label = D.createElement('summary'), body = D.createElement('div');
      owned.add(fold);
      fold.dataset.hmOriginal='1';
      label.textContent='正文边界不明 · 展开核对原文';
      body.style.whiteSpace='pre-wrap';
      fold.append(label,body);
      fold.addEventListener('toggle',()=>{ body.textContent=fold.open && same() ? text : ''; });
      box.after(fold);
    });
  }

  function install(ctx, enabled) {
    const fmt = ctx?.messageFormatter, stage = fmt?.stage?.BEFORE_REGEX;
    if (!stage || typeof fmt.addHook !== 'function') return false;
    // ST 1.19 只提供 addHook。父页面仅登记一次，卸载时释放当前实例的处理函数。
    const key = Symbol.for('hemini.display.beforeRegex.v1');
    let slot = W[key];
    if (slot?.formatter !== fmt) {
      const bridge = { formatter:fmt, current:null };
      fmt.addHook((text, meta) => bridge.current?.(text,meta) ?? text, {stage});
      W[key] = slot = bridge;
    }
    function display(text, meta = {}) {
      if (!enabled() || runtimeDisposed || meta.isReasoning || meta.isSystem || meta.isUser ||
          typeof text !== 'string' || text.length>96000 || !marker.test(text)) return text;
      const live = adapter.getST(), id = Number(meta.messageId), msg = live?.chat?.[id], sp = live?.streamingProcessor;
      if (!Number.isInteger(id) || id<1 || !msg || msg.is_user || msg.is_system || msg.mes !== text ||
          msg.extra?.display_text || msg.extra?.tool_invocations || msg.extra?.media?.length ||
          (sp && (sp.messageId===id || sp.messageId===-1) && !sp.isFinished) || live?.mainApi!=='openai') return text;
      const prompts = live.chatCompletionSettings?.prompts;
      if (!Array.isArray(prompts) || !CORE_SIGNATURE_IDS.every(k=>prompts.some(p=>p?.identifier===k))) return text;
      const card = live.characters?.[live.characterId], ext = live.extensionSettings;
      if (ext?.disabledExtensions?.includes('regex') ||
          !ext?.preset_allowed_regex?.openai?.includes(live.chatCompletionSettings.preset_settings_openai)) return text;
      const scripts = ext.character_allowed_regex?.includes(card?.avatar) && card?.data?.extensions?.regex_scripts;
      const wrap = Array.isArray(scripts) && scripts.some(r=>r?.markdownOnly && !r.disabled && r.enabled!==false &&
        Array.isArray(r.placement) && r.placement.includes(2) && typeof r.findRegex==='string' && r.findRegex.includes('<now_plot>'));
      const result = repair(text, wrap);
      if (result===text && head.test(text) && !/<\/think(?:ing)?>/i.test(text) && !unsafe.test(text)) {
        // 把首个换行只找一次，避免连续空行时反复扫描剩余全文。
        const line = text.indexOf('\n');
        if (line>=0 && /\S/.test(text.slice(line+1))) offerOriginal(id,msg,text,enabled);
      }
      return result;
    }
    slot.current = display;
    cleanupFns.push(()=>{
      if (slot.current===display) slot.current=null;
      D.querySelectorAll('#chat [data-hm-original]').forEach(el=>{ if (owned.has(el)) el.remove(); });
    });
    return true;
  }
  // 发包副本仅接受已有边界的缺尾，不解开代码围栏、不调整排版、不凭空补出正文。
  function boundaries(raw) {
    if (typeof raw!=='string' || raw.length>96000) return raw;
    const thought=head.test(raw) && !/<\/think(?:ing)?>/i.test(raw);
    const options=/<\/option>\s*$/i.test(raw) && /<options>/i.test(raw);
    if ((!thought && !options) || unsafe.test(raw)) return raw;
    const fixed=repair(raw);
    if (fixed===raw) return raw;
    let before=fixed;
    if (thought) before=before.replace(/<\/think(?:ing)?>\n/i,'');
    if (options) before=before.replace(/<\/options>(?=\s*$)/i,'').trimEnd();
    return before===raw.trimEnd() || before===raw ? fixed : raw;
  }
  return { repair, boundaries, install };
})();

// ── 新手引导 · 并肩标注（潮痕 v3）──────────────────────────────────────────
// 模块登记（对应 astra/UI_LANGUAGE.md §16 五个旋钮）：
// · Hemini 新手引导  主角物 引导票卡（编号票头 + 撕票虚线 + 底部潮位刻度）
//                    舞台图 无（复用设置面板的离屏织纹纸底；轻遮罩下保留酒馆原画面）
//                    主色线 黄铜 --brass（取景框四角、指引线、当前刻度）
//                    节奏   安静克制（框与卡 0.45s 滑移，线条 0.5s 描出，响应 prefers-reduced-motion）
//                    专属记号 取景框四角括号 + 从票卡描向目标的一笔指引线
// 文案来自《新手引导文案与接入说明.md》（Gemini 定稿）。
// 本段由 build.mjs 拼进设置面板脚本尾部，直接复用面板里的 W / D / cleanupFns / quickBar / summaryEngine 等。
// 原则：任何一步找不到目标就退成居中票卡；任何异常都只会让引导提前收起，绝不卡住酒馆。
const GUIDE_HOST_ID = 'hemini-guide-host';
const GUIDE_SEEN_KEY = 'hemini-guide-seen-v1';

const GUIDE_CSS = `
:host {
  all: initial;
  display: contents;
  color-scheme: dark;
  --surface: #141b1d;
  --raise: #1b2426;
  --sunk: #0a0f10;
  --ink: #ece7da;
  --ink2: #c2c6ba;
  --ink3: #a1a89d;
  --line: rgba(236, 231, 218, .11);
  --line2: rgba(236, 231, 218, .22);
  --line3: rgba(236, 231, 218, .42);
  --brass: #dba85c;
  --rose: #f0758a;
  --brass-wash: rgba(219, 168, 92, .13);
  --fill: #dba85c;
  --on-fill: #17110a;
  --shade: rgba(4, 7, 8, .52);
  --drop: rgba(0, 0, 0, .5);
  --serif: "Songti SC", "Source Han Serif SC", "Noto Serif CJK SC", "Noto Serif SC", "STZhongsong", "STSong", "SimSun", serif;
  --sans: "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, sans-serif;
  --num: "Didot", "Bodoni 72", "Bodoni MT", "Palatino Linotype", "Book Antiqua", "Noto Serif", Georgia, "Songti SC", serif;
  --ease: cubic-bezier(.2, .7, .2, 1);
  --ft: 56px;
}
:host(.light-ink) {
  color-scheme: light;
  --surface: #f6f1e6;
  --raise: #fffaf0;
  --sunk: #ebe4d3;
  --ink: #27231c;
  --ink2: #4e493d;
  --ink3: #615b4c;
  --line: rgba(39, 35, 28, .13);
  --line2: rgba(39, 35, 28, .27);
  --line3: rgba(39, 35, 28, .48);
  --brass: #7d5010;
  --rose: #a3203f;
  --brass-wash: rgba(125, 80, 16, .1);
  --fill: #d9a44c;
  --on-fill: #1c1408;
  --shade: rgba(52, 42, 24, .3);
  --drop: rgba(60, 46, 20, .26);
}
* { box-sizing: border-box; min-width: 0; }
[hidden] { display: none !important; }
dialog.g {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  overflow: hidden;
  color: var(--ink);
  font: 14px/1.7 var(--sans);
  letter-spacing: .02em;
  outline: none;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
  transition: opacity .18s;
}
:host(.light-ink) dialog.g { -webkit-font-smoothing: auto; }
dialog.g[open] { display: block; animation: g-show .22s ease-out both; }
dialog.g.leaving { opacity: 0; }
dialog.g::backdrop { background: transparent; }
@keyframes g-show { from { opacity: 0; } }

/* 轻遮罩：整屏一层半透明，挖掉目标那一块（SVG 奇偶填充），酒馆画面仍看得见。
   不用“超大阴影”的写法：高分屏手机上那种阴影会超出可绘制尺寸被整块丢掉。 */
.g-shade {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.g-shade path { fill: var(--shade); fill-rule: evenodd; }
.g.tracking .g-card { transition-duration: .12s; }
.g.instant .g-card { transition: none; }

/* 取景框与指引线 */
.g-ink {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: visible;
}
.g-ink path { fill: none; vector-effect: non-scaling-stroke; }
.g-hair {
  stroke: var(--brass);
  stroke-width: 1;
  opacity: .5;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: g-draw .6s .12s var(--ease) forwards;
}
.g-corners {
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0;
  animation: g-pop .38s .08s var(--ease) forwards, g-breath 2.6s 1.2s ease-in-out infinite;
}
.g-corners path { stroke: var(--brass); stroke-width: 2; stroke-linecap: square; }
.g-ring.sub .g-hair { opacity: .32; }
.g-ring.sub .g-corners { animation-delay: .5s, 1.6s; }
.g-ring.sub .g-hair { animation-delay: .55s; }
.g-line {
  stroke: var(--brass);
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: g-draw .55s .32s var(--ease) forwards;
}
.g-head {
  stroke: var(--brass);
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0;
  animation: g-fade .2s .8s forwards;
}
.g-pin { fill: var(--brass); opacity: 0; animation: g-fade .2s .3s forwards; }
@keyframes g-draw { to { stroke-dashoffset: 0; } }
@keyframes g-pop { from { opacity: 0; transform: scale(1.14); } to { opacity: 1; transform: none; } }
@keyframes g-breath { 0%, 100% { opacity: 1; } 50% { opacity: .45; } }
@keyframes g-fade { to { opacity: 1; } }

/* 引导票卡 */
.g-card {
  position: absolute;
  left: 0;
  top: 0;
  width: 380px;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
  filter: drop-shadow(0 20px 34px var(--drop));
  transition: transform .45s var(--ease);
}
.g-sheet {
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1 1 auto;
  background: var(--surface) var(--grain, none) 0 0/192px 192px;
  background-blend-mode: soft-light;
  box-shadow: inset 0 0 0 1px var(--line2);
  -webkit-mask:
    radial-gradient(circle 7px at 0 calc(100% - var(--ft)), transparent 6.5px, #000 7px) 0 0/51% 100% no-repeat,
    radial-gradient(circle 7px at 100% calc(100% - var(--ft)), transparent 6.5px, #000 7px) 100% 0/51% 100% no-repeat;
  mask:
    radial-gradient(circle 7px at 0 calc(100% - var(--ft)), transparent 6.5px, #000 7px) 0 0/51% 100% no-repeat,
    radial-gradient(circle 7px at 100% calc(100% - var(--ft)), transparent 6.5px, #000 7px) 100% 0/51% 100% no-repeat;
}
.g-sheet::before {
  content: "";
  display: block;
  flex: none;
  height: 2px;
  background: var(--brass);
  opacity: .85;
}
.g-hd {
  flex: none;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 12px 0 22px;
}
.g-no {
  display: inline-flex;
  align-items: baseline;
  gap: 3px;
  font: 400 13px/1 var(--num);
  letter-spacing: .06em;
  color: var(--ink3);
  font-variant-numeric: lining-nums tabular-nums;
}
.g-no b { font-size: 24px; font-weight: 400; color: var(--brass); letter-spacing: .02em; }
.g-tag {
  padding-left: 12px;
  border-left: 1px solid var(--line2);
  font: 600 12.5px/1.3 var(--serif);
  letter-spacing: .16em;
  color: var(--ink2);
  white-space: nowrap;
}
.g-skip {
  margin-left: auto;
  min-height: 32px;
  padding: 0 8px;
  font-size: 12.5px;
  letter-spacing: .08em;
  color: var(--ink3);
}
.g-skip:hover { color: var(--brass); }
.g-title {
  flex: none;
  margin: 12px 22px 0;
  font: 600 19px/1.45 var(--serif);
  letter-spacing: .06em;
  color: var(--ink);
}
.g-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  margin-top: 8px;
  padding: 0 22px 16px;
  font-size: 13.5px;
  line-height: 1.78;
  color: var(--ink2);
  scrollbar-width: thin;
  scrollbar-color: var(--line2) transparent;
}
.g-body p { margin: 0; text-wrap: pretty; }
.g-body p + p, .g-body p + ul, .g-body ul + p, .g-body .g-mock + p, .g-body p + .g-mock { margin-top: .65em; }
.g-body b { color: var(--ink); font-weight: 600; }
.g-body ul { list-style: none; margin: .5em 0 0; padding: 0; display: grid; gap: .3em; }
.g-body li { position: relative; padding-left: 1.15em; }
.g-body li::before {
  content: "";
  position: absolute;
  left: 0;
  top: .9em;
  width: .6em;
  height: 1px;
  background: var(--brass);
}
.g-body .rose { color: var(--rose); }
.k {
  display: inline-block;
  padding: 0 .45em;
  border: 1px solid var(--line2);
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--ink);
  white-space: nowrap;
}
.g-hint {
  font-size: 12.5px;
  color: var(--ink3);
}
.g-swap { animation: g-in .3s var(--ease) both; }
@keyframes g-in { from { opacity: 0; transform: translateY(4px); } }

/* 位置示意（找不到真实底栏时） */
.g-mock {
  padding: 10px 12px 9px;
  border: 1px dashed var(--line2);
  background: var(--sunk);
}
.g-mock-cap { font-size: 12px; line-height: 1.55; color: var(--ink3); margin-bottom: 8px; }
.g-mock-prose { display: grid; gap: 5px; margin-bottom: 8px; }
.g-mock-prose i { display: block; height: 4px; background: var(--line); }
.g-mock-prose i:nth-child(2) { width: 82%; }
.g-mock-prose i:nth-child(3) { width: 64%; }
.m-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px 6px;
  padding-top: 6px;
  border-top: 1px solid var(--line);
  font-size: 11px;
  line-height: 1.4;
  color: var(--ink2);
}
.m-lbl { font-family: var(--serif); font-weight: 600; letter-spacing: .08em; color: var(--ink3); }
.m-seg { display: inline-flex; border: 1px solid var(--line2); }
.m-seg span { min-width: 18px; padding: 0 4px; text-align: center; border-right: 1px solid var(--line); }
.m-seg span:last-child { border-right: 0; }
.m-seg span.on { color: var(--ink); background: rgba(128, 128, 128, .14); font-weight: 600; }
.m-btn { padding: 0 5px; border: 1px solid var(--line2); }
.m-sep { width: 1px; height: 10px; background: var(--line2); }
.m-right { margin-left: auto; display: inline-flex; align-items: center; gap: 7px; color: var(--ink3); }
.m-right svg, .k.ico svg { width: 12px; height: 12px; fill: none; stroke: currentColor; stroke-width: 1.3; stroke-linecap: round; stroke-linejoin: round; }
.k.ico svg { width: 13px; height: 13px; vertical-align: -2px; }
.m-hl { outline: 1.5px solid var(--brass); outline-offset: 2px; }

/* 第 7 步 · 自动总结配置 */
.f-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 0;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  margin-top: .8em;
}
.f-copy { flex: 1; display: grid; gap: 2px; }
.f-copy b { font-size: 14px; }
.tag {
  display: inline-block;
  margin-left: 8px;
  padding: 0 6px;
  font-size: 11.5px;
  line-height: 1.6;
  font-weight: 400;
  letter-spacing: .06em;
  vertical-align: 1px;
  background: var(--brass-wash);
  color: var(--brass);
}
.f-note {
  margin-top: .7em;
  padding: 8px 10px;
  border-left: 2px solid var(--brass);
  background: var(--brass-wash);
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ink2);
}
.f-sec {
  margin: 1.1em 0 .45em;
  font: 600 13px/1.4 var(--serif);
  letter-spacing: .14em;
  color: var(--ink);
}
.f-opts { display: grid; border-top: 1px solid var(--line); }
.f-opt {
  display: grid;
  grid-template-columns: 2em 1fr;
  align-items: start;
  gap: 4px;
  min-height: 0;
  padding: 8px 6px 8px 0;
  border-bottom: 1px solid var(--line);
  text-align: left;
  justify-content: stretch;
  color: var(--ink2);
  box-shadow: inset 0 0 0 transparent;
}
.f-opt .f-n { font: 400 17px/1.2 var(--num); color: var(--ink3); text-align: center; padding-top: 1px; }
.f-opt .f-t { display: grid; gap: 1px; }
.f-opt .f-t b { font-weight: 600; color: var(--ink2); }
.f-opt .f-t small { font-size: 12px; line-height: 1.5; color: var(--ink3); }
.f-opt:hover .f-t b { color: var(--ink); }
.f-opt[aria-checked="true"] { box-shadow: inset 2px 0 0 var(--brass); background: var(--brass-wash); }
.f-opt[aria-checked="true"] .f-n { color: var(--brass); }
.f-opt[aria-checked="true"] .f-t b { color: var(--ink); }
.f-extra { margin-top: 8px; }
.f-extra input, .f-extra select {
  width: 100%;
  height: 36px;
  padding: 0 10px;
  border: 1px solid var(--line2);
  border-radius: 0;
  background: var(--sunk);
  color: var(--ink);
  font: 13px/1.4 var(--sans);
  outline: none;
}
.f-extra input:focus, .f-extra select:focus { border-color: var(--brass); }
.f-extra small { display: block; margin-top: 4px; font-size: 12px; line-height: 1.55; color: var(--ink3); }

/* 底栏：撕票虚线 + 潮位刻度 + 按钮 */
.g-ft {
  position: relative;
  flex: none;
  height: var(--ft);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 14px 0 22px;
}
.g-ft::before {
  content: "";
  position: absolute;
  left: 12px;
  right: 12px;
  top: 0;
  height: 1px;
  background: repeating-linear-gradient(90deg, var(--line3) 0 5px, transparent 5px 10px);
}
.g-tide { flex: 1; display: flex; align-items: flex-end; gap: 7px; height: 16px; }
.g-tide i { display: block; width: 1px; height: 6px; background: var(--line3); transition: height .25s var(--ease), background-color .25s; }
.g-tide i.past { background: var(--ink3); }
.g-tide i.on { width: 2px; height: 16px; background: var(--brass); }
.g-acts { display: flex; align-items: center; gap: 8px; flex: none; }

button {
  appearance: none;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .4em;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  cursor: pointer;
  transition: color .18s, background-color .18s, border-color .18s, filter .18s, box-shadow .18s;
}
button:active { transform: translateY(1px); }
:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.primary, .plain {
  min-height: 34px;
  padding: 0 14px;
  border: 1px solid transparent;
  font-size: 13px;
  letter-spacing: .06em;
  white-space: nowrap;
}
.primary { background: var(--fill); color: var(--on-fill); font-weight: 600; }
.primary:hover { filter: brightness(1.08); }
.plain { border-color: var(--line3); color: var(--ink); }
.plain:hover { border-color: var(--ink); background: var(--line); }

.sw-btn { width: 44px; min-height: 36px; justify-content: flex-end; flex: none; }
.sw-knob { position: relative; display: block; width: 38px; height: 20px; border: 1px solid var(--line3); background: var(--sunk); transition: border-color .18s, background-color .18s; }
.sw-knob::after { content: ""; position: absolute; top: 3px; left: 3px; width: 12px; height: 12px; background: var(--ink3); transition: transform .18s var(--ease), background-color .18s; }
.sw-btn:hover .sw-knob { border-color: var(--ink2); }
.sw-btn[aria-checked="true"] .sw-knob { border-color: var(--fill); background: var(--fill); }
.sw-btn[aria-checked="true"] .sw-knob::after { transform: translateX(18px); background: var(--on-fill); }

@media (max-width: 639px) {
  .g-hd { padding-left: 18px; }
  .g-title { margin: 10px 18px 0; font-size: 17px; }
  .g-body { padding: 0 18px 14px; font-size: 13px; }
  .g-ft { padding: 0 10px 0 18px; gap: 8px; }
  .g-tide { gap: 5px; }
  .primary, .plain { padding: 0 11px; }
}
@media (prefers-reduced-motion: reduce) {
  dialog.g, .g-card, .g-tide i { transition: none !important; }
  dialog.g[open] { animation: none; }
  .g-hair, .g-line { animation: none; stroke-dashoffset: 0; }
  .g-corners, .g-head, .g-pin { animation: none; opacity: 1; }
  .g-swap { animation: none; }
}
`;

const guide = (() => {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const STEP_COUNT = 7;
  let host = null;
  let gRoot = null;
  let dlg = null;
  let cardEl = null;
  let shadeEl = null;
  let shadeCur = null;
  let shadeFrom = null;
  let shadeTo = null;
  let shadeT0 = 0;
  let shadeDur = 0;
  let shadeRaf = 0;
  let inkEl = null;
  let step = 0;
  let mode = '';
  let inkKey = '';
  let grainUrl = '';
  let prevFocus = null;
  let rafId = 0;
  let pollId = 0;
  let followUntil = 0;
  let followToken = null;
  let lastSig = '';
  let foldRestore = false;
  let autoId = 0;
  let firstPlace = true;
  let unbinders = [];
  let profiles = [];
  let batchSize = 12;
  const form = { autoEnabled: false, modelMode: 'main', customModel: '', profileId: '' };

  const vw = () => W.innerWidth || D.documentElement.clientWidth || 1024;
  const vh = () => W.innerHeight || D.documentElement.clientHeight || 768;
  const narrow = () => vw() < 640;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduced = () => {
    try { return !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { return false; }
  };

  function isSeen() {
    try { return W.localStorage.getItem(GUIDE_SEEN_KEY) === '1'; } catch { return true; }
  }
  function markSeen() {
    try { W.localStorage.setItem(GUIDE_SEEN_KEY, '1'); } catch { }
  }

  // 量一个真实元素；不可见、零尺寸或已脱离页面都返回 null
  function box(el) {
    try {
      if (!el || !el.isConnected) return null;
      const r = el.getBoundingClientRect();
      if (!r || r.width < 2 || r.height < 2) return null;
      const cs = W.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return null;
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    } catch { return null; }
  }
  function union(list) {
    const rs = list.filter(Boolean);
    if (!rs.length) return null;
    const left = Math.min(...rs.map(r => r.left));
    const top = Math.min(...rs.map(r => r.top));
    const right = Math.max(...rs.map(r => r.right));
    const bottom = Math.max(...rs.map(r => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }
  const grow = (r, p) => ({ left: r.left - p, top: r.top - p, right: r.right + p, bottom: r.bottom + p, width: r.width + p * 2, height: r.height + p * 2 });
  const onScreen = r => r.top >= 4 && r.left >= 0 && r.bottom <= vh() - 4 && r.right <= vw();

  // ── 目标查找（每次现找，底栏重绘或换楼层也跟得上） ──
  function wandButton() {
    const el = D.getElementById('extensionsMenuButton');
    return box(el) ? el : null;
  }
  function qbHost() {
    const h = D.getElementById(QUICKBAR_HOST_ID);
    return h && h.shadowRoot ? h : null;
  }
  function qbPart(sel) {
    const h = qbHost();
    try { return h ? h.shadowRoot.querySelector(sel) : null; } catch { return null; }
  }
  function gearButton() {
    const el = qbPart('[data-qb="panel"]');
    return box(el) ? el : null;
  }

  // 每一步：hole = 要露出来的范围；rings = 主取景框；sub = 次要框；aim = 指引线对准的范围
  function targetsFor(i) {
    if (i === 1) {
      const e = gearButton();
      const w = wandButton();
      if (e) return { hole: [e], rings: [e], sub: w ? [w] : [], aim: [e], scroll: qbHost() };
      if (w) return { hole: [w], rings: [w], sub: [], aim: [w], scroll: null };
      return null;
    }
    if (i === 2) {
      const bar = qbPart('.qb-bar');
      const h = qbHost();
      return bar && h ? { hole: [h], rings: [h], sub: [], aim: [h], scroll: h } : null;
    }
    if (i === 3) {
      const seg = qbPart('.qb-seg');
      const bd = qbPart('[data-qb="bdsm"]');
      return seg ? { hole: [seg, bd], rings: [seg], sub: bd ? [bd] : [], aim: [seg, bd], scroll: qbHost() } : null;
    }
    if (i === 4) {
      const sum = qbPart('[data-qb="summary"]');
      return sum ? { hole: [sum], rings: [sum], sub: [], aim: [sum], scroll: qbHost() } : null;
    }
    return null;
  }

  // ── 文案（定稿见《新手引导文案与接入说明.md》） ──
  const STEPS = [
    {
      tag: '欢迎',
      title: '欢迎使用 Hemini',
      center: true,
      body: () =>
        '<p>这是一套主打<b>活人感、去八股、稳节奏</b>的现代叙事预设，已内置正文美化、时间栏、行动选项与剧情总结，启用酒馆助手即可开箱即用。</p>' +
        '<p>接下来花 30 秒，带你认一下界面上的几个顺手入口。</p>' +
        '<p class="g-hint">随时可以点右上角跳过，日后在「Hemini 设置 → 更多」里能随时重看。</p>',
    },
    {
      tag: '总控入口',
      title: '所有玩法开关，都在这里调',
      body: () =>
        '<p>平时聊天画面保持干净，想调整预设时有 3 个入口：</p>' +
        '<ul>' +
          '<li>点正文底栏最右边的 <span class="k ico">' + QB_ICON_GEAR + '</span> 齿轮（最顺手）</li>' +
          '<li>打开输入框左侧<b>魔法棒扩展菜单</b> → <span class="k">Hemini 设置</span></li>' +
          '<li>在输入框直接发 <span class="k">/hemini</span></li>' +
        '</ul>' +
        '<p>在<b>故事</b>里选择快捷组合，调整主角代笔、节奏和人称。想切换写法，打开<b>文风</b>。也可以用右上角的放大镜查找设置。</p>' +
        '<p>在<b>阅读</b>里调整时间栏、行动选项、人物心声和原生思考框，在<b>记忆</b>里管理剧情档案。</p>',
    },
    {
      tag: '快捷底栏',
      title: '回复底部这条细线，就是你的随手控制台',
      mock: 'bar',
      body: () =>
        '<p>最新一条 AI 回复的正文（或选项）正下方，会自动挂出这条细线快捷条，<b>只跟着最新一楼走，不会在历史楼层刷屏</b>。</p>' +
        '<p>日常最常动的<b>亲密挡位</b>和<b>剧情总结</b>都在这里一键直达，不用反复打开大面板。</p>' +
        '<p>嫌占地方就点最右侧的 <span class="k ico">' + QB_ICON_EYE + '</span> 小眼睛收起，整行只剩齿轮和一只闭上的 <span class="k ico">' + QB_ICON_EYE_SHUT + '</span> 眼睛；再点一下眼睛就展开。</p>',
    },
    {
      tag: '亲密切档',
      title: '想涩涩时，直接在这里切档就行',
      mock: 'gear',
      body: () =>
        '<p>平时默认停在 <span class="k">0 档</span>，日常剧情完全不受亲密词库干扰；气氛到了直接点下面的数字，<b>自动保存，下一轮立刻生效</b>，完事点回 <span class="k">0</span> 即可：</p>' +
        '<ul>' +
          '<li><b>点 0 全部关闭。</b>在「设置 → 亲密」里单开底座时，底栏也亮 0。</li>' +
          '<li><b class="rose">1 档 · 慢火温存</b>：开启 R18 底座（直白词库 + 动作实写防拉远镜头），按前戏、触感、深入与余韵逐阶段细磨。</li>' +
          '<li><b class="rose">2 档 · 强势征服</b>：干柴烈火快节奏切入高张力交锋、羞耻直视破防、极限体位、高潮连干与潮吹灌精。</li>' +
          '<li><b class="rose">3 档 · 狂野极限</b>：在 2 档基础上叠加按头深喉口爆、淫具玩弄与双穴填满。</li>' +
          '<li><b>BDSM 开关</b>：专管 3 档里的捆绑蒙眼、掐脖掌掴痛感与主奴调教；<b>关掉后会从 3 档彻底剔除 BDSM 内容，不发给模型</b>。</li>' +
        '</ul>',
    },
    {
      tag: '防超限与防失忆',
      title: '长对话不爆上下文，也不容易失忆',
      mock: 'summary',
      body: () =>
        '<p>聊久了对话太长、怕超出上下文或模型忘设定时，点底栏的 <span class="k">总结</span> 打开剧情档案。</p>' +
        '<p>它会自动把过时的旧楼整理成<b>两份记录</b>：一份<b>永不被二次洗稿的分卷纪要</b>，加一份<b>5 栏长期状态账本</b>（时间地点、人物关系、关键物品、未决约定、限知秘密）。</p>' +
        '<p>归档成功后，系统会把已汇总的旧楼<b>真正隐藏（不再发给 AI，实打实省上下文）</b>，同时<b>永久保留第 0 楼开场白和最近几楼原文</b>不断片。所有记录只存在当前聊天内部（零孤儿世界书、开分支不串档），写偏了随时能<b>手动改字</b>或<b>一键撤销并还原旧楼</b>。</p>',
    },
    {
      tag: '进阶能力',
      title: '日常直接聊，需要时再调',
      center: true,
      body: () =>
        '<p>默认开启<b>满血模式</b>。普通卡沿用酒馆世界书，适配卡可按场景和本地检索结果选取公开资料。检查发现异常只作提示，随时可以继续发言。</p>' +
        '<p>如果正文看起来少了一段，打开<b>设置 → 生成 → 本轮诊断</b>。遇到插件冲突，可以试试兼容模式，或切到原生模式。</p>' +
        '<p class="g-hint"><b>更多</b>里可以调整工具正文和消息整理。重排资料、指定格式和断流续写等实验功能默认关闭，按需开启。部分功能可能影响卡片格式或产生额外费用，随时可以恢复推荐配置。</p>',
    },
    {
      tag: '自动总结配置',
      title: '要不要开启自动总结？',
      center: true,
      wide: true,
      body: () =>
        '<p>手动总结之外，Hemini 也内置了<b>自动总结</b>：每累积一定数量的旧楼，会在回复结束后自动归档并隐藏旧上下文，长线跑团更省心。</p>' +
        '<div class="f-row">' +
          '<div class="f-copy"><b>开启自动总结<span class="tag">推荐开启</span></b></div>' +
          '<button type="button" class="sw-btn" role="switch" aria-checked="' + (form.autoEnabled ? 'true' : 'false') + '" aria-label="开启自动总结" data-g="auto"><span class="sw-knob" aria-hidden="true"></span></button>' +
        '</div>' +
        '<p class="f-note"><b>提示</b>：开启后每卷最多整理 <b>' + batchSize + '</b> 条旧消息。篇幅较长时会提前分卷，每卷自动多发起一次总结请求，<b>会额外消耗一定 Token</b>；如果你额度较紧、想完全自己掌握节奏，保持关闭即可，随时点底栏「总结」手动跑。</p>' +
        '<div class="f-sec" id="g-model-h">总结所用模型</div>' +
        '<div class="f-opts" role="radiogroup" aria-labelledby="g-model-h">' +
          modelOpt('main', '1', '跟随当前主模型（默认）', '零配置，直接用当前 API') +
          modelOpt('custom', '2', '同渠道自定义轻量模型 ID', '沿用当前主渠道的 Key 与地址，省钱提速') +
          modelOpt('profile', '3', 'Connection Manager 独立连接', '用你在酒馆「连接配置」里建好的副模型') +
        '</div>' +
        '<div class="f-extra" id="g-extra">' + extraHtml() + '</div>',
    },
  ];

  function modelOpt(val, n, title, sub) {
    const on = form.modelMode === val;
    return '<button type="button" class="f-opt" role="radio" aria-checked="' + (on ? 'true' : 'false') + '" tabindex="' + (on ? '0' : '-1') + '" data-g="mode|' + val + '">' +
      '<span class="f-n">' + n + '</span><span class="f-t"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span></button>';
  }

  function extraHtml() {
    if (form.modelMode === 'custom') {
      return '<input type="text" data-g="custom" value="' + esc(form.customModel) + '" placeholder="填模型 ID，如 gemini-helium / gemini-3.5-flash" aria-label="自定义总结模型 ID" autocomplete="off" spellcheck="false">' +
        '<small>留空则仍跟随当前主模型。</small>';
    }
    if (form.modelMode === 'profile') {
      if (!profiles.length) {
        return '<small>还没有可用的独立连接。可以先在酒馆的「连接配置」里建一个副模型，之后在底栏「总结」的档案里再选；现在保存会先跟随当前主模型。</small>';
      }
      const cur = profiles.some(p => p.id === form.profileId) ? form.profileId : profiles[0].id;
      form.profileId = cur;
      return '<select data-g="profile" aria-label="选择独立连接">' +
        profiles.map(p => '<option value="' + esc(p.id) + '"' + (p.id === cur ? ' selected' : '') + '>' + esc(p.name + (p.model ? '（' + p.model + '）' : '')) + '</option>').join('') +
        '</select>';
    }
    return '';
  }

  function mockHtml(kind) {
    const cap = '现在还没有可指的回复，先看示意：进入聊天后，它挂在<b>最新一条 AI 回复</b>的正文下方。';
    const hl = k => (kind === k ? ' m-hl' : '');
    return '<div class="g-mock" aria-hidden="true">' +
      '<div class="g-mock-cap">' + cap + '</div>' +
      '<div class="g-mock-prose"><i></i><i></i><i></i></div>' +
      '<div class="m-bar' + hl('bar') + '">' +
        '<span class="m-lbl">亲密挡位</span>' +
        '<span class="m-seg' + hl('gear') + '"><span class="on">0</span><span>1</span><span>2</span><span>3</span></span>' +
        '<span class="m-sep"></span>' +
        '<span class="m-btn' + hl('gear') + '">BDSM</span>' +
        '<span class="m-sep"></span>' +
        '<span class="m-btn' + hl('summary') + '">总结</span>' +
        '<span class="m-right">' + QB_ICON_GEAR + QB_ICON_EYE + '</span>' +
      '</div>' +
    '</div>';
  }

  // ── 渲染票卡 ──
  function renderCard() {
    if (!cardEl) return;
    const st = STEPS[step];
    const n = String(step + 1).padStart(2, '0');
    const isFirst = step === 0;
    const isLast = step === STEP_COUNT - 1;
    const body = (mode === 'mock' && st.mock ? mockHtml(st.mock) : '') + st.body();
    const ticks = Array.from({ length: STEP_COUNT }, (_, i) => '<i class="' + (i < step ? 'past' : (i === step ? 'on' : '')) + '"></i>').join('');
    cardEl.innerHTML =
      '<div class="g-sheet">' +
        '<header class="g-hd">' +
          '<span class="g-no"><b>' + n + '</b>/ 0' + STEP_COUNT + '</span>' +
          '<span class="g-tag">' + esc(st.tag) + '</span>' +
          '<button type="button" class="g-skip" data-g="skip">跳过</button>' +
        '</header>' +
        '<h2 class="g-title g-swap" id="g-title">' + esc(st.title) + '</h2>' +
        '<div class="g-body g-swap">' + body + '</div>' +
        '<footer class="g-ft">' +
          '<span class="g-tide" aria-label="第 ' + (step + 1) + ' 步，共 ' + STEP_COUNT + ' 步">' + ticks + '</span>' +
          '<span class="g-acts">' +
            (isFirst
              ? '<button type="button" class="plain" data-g="skip">跳过</button><button type="button" class="primary" data-g="next">开始导览</button>'
              : '<button type="button" class="plain" data-g="prev">上一步</button>' +
                (isLast
                  ? '<button type="button" class="primary" data-g="finish">完成配置，开始游玩</button>'
                  : '<button type="button" class="primary" data-g="next">下一步</button>')) +
          '</span>' +
        '</footer>' +
      '</div>';
    dlg.setAttribute('aria-labelledby', 'g-title');
  }

  function focusPrimary() {
    try {
      const b = cardEl && cardEl.querySelector('.primary');
      if (b) b.focus({ preventScroll: true });
    } catch { }
  }

  // ── 取景框与指引线（SVG） ──
  function svgEl(tag, attrs) {
    const el = D.createElementNS(SVGNS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  function rectPath(r) {
    return 'M' + r.left + ' ' + r.top + 'H' + r.right + 'V' + r.bottom + 'H' + r.left + 'Z';
  }
  function cornerPath(r) {
    const L = Math.max(5, Math.min(12, r.width / 3, r.height / 3));
    const { left: x1, top: y1, right: x2, bottom: y2 } = r;
    return 'M' + x1 + ' ' + (y1 + L) + 'V' + y1 + 'H' + (x1 + L) +
      'M' + (x2 - L) + ' ' + y1 + 'H' + x2 + 'V' + (y1 + L) +
      'M' + x2 + ' ' + (y2 - L) + 'V' + y2 + 'H' + (x2 - L) +
      'M' + (x1 + L) + ' ' + y2 + 'H' + x1 + 'V' + (y2 - L);
  }
  function ensureInk(key, ringCount, subCount, wantArrow) {
    if (inkKey === key) return;
    inkKey = key;
    while (inkEl.firstChild) inkEl.removeChild(inkEl.firstChild);
    const mk = sub => {
      const g = svgEl('g', { class: 'g-ring' + (sub ? ' sub' : '') });
      g.appendChild(svgEl('path', { class: 'g-hair', pathLength: '1' }));
      const c = svgEl('g', { class: 'g-corners' });
      c.appendChild(svgEl('path', {}));
      g.appendChild(c);
      inkEl.appendChild(g);
    };
    for (let i = 0; i < ringCount; i++) mk(false);
    for (let i = 0; i < subCount; i++) mk(true);
    if (wantArrow) {
      const a = svgEl('g', { class: 'g-arrow' });
      a.appendChild(svgEl('path', { class: 'g-line', pathLength: '1' }));
      a.appendChild(svgEl('path', { class: 'g-head' }));
      a.appendChild(svgEl('circle', { class: 'g-pin', r: '2.5', cx: '0', cy: '0' }));
      inkEl.appendChild(a);
    }
  }
  function drawRings(list) {
    const rings = inkEl.querySelectorAll('.g-ring');
    list.forEach((r, i) => {
      const g = rings[i];
      if (!g || !r) return;
      g.querySelector('.g-hair').setAttribute('d', rectPath(r));
      g.querySelector('.g-corners path').setAttribute('d', cornerPath(r));
    });
  }
  function drawArrow(card, ring) {
    const a = inkEl.querySelector('.g-arrow');
    if (!a) return;
    const geo = ring && arrowGeo(card, ring);
    a.style.display = geo ? '' : 'none';
    if (!geo) return;
    a.querySelector('.g-line').setAttribute('d', geo.line);
    a.querySelector('.g-head').setAttribute('d', geo.head);
    const pin = a.querySelector('.g-pin');
    pin.setAttribute('cx', String(geo.sx));
    pin.setAttribute('cy', String(geo.sy));
  }
  function arrowGeo(c, r) {
    const cx = (r.left + r.right) / 2;
    const cy = (r.top + r.bottom) / 2;
    const cMid = c.x + c.w / 2;
    let S;
    let n1;
    if (r.top >= c.y + c.h - 1 || r.bottom <= c.y + 1) {
      const below = r.top >= c.y + c.h - 1;
      let sx = clamp(cx, c.x + 40, c.x + c.w - 40);
      if (Math.abs(sx - cx) < 48) sx = clamp(cx + (cx <= cMid ? 72 : -72), c.x + 40, c.x + c.w - 40);
      S = { x: sx, y: below ? c.y + c.h + 4 : c.y - 4 };
      n1 = { x: 0, y: below ? 1 : -1 };
    } else {
      const right = r.left >= c.x + c.w - 1;
      S = { x: right ? c.x + c.w + 4 : c.x - 4, y: clamp(cy, c.y + 34, c.y + c.h - 34 - 56) };
      n1 = { x: right ? 1 : -1, y: 0 };
    }
    let E;
    let n2;
    const ex = clamp(cx, r.left + 8, r.right - 8);
    if (S.y <= r.top) { E = { x: ex, y: r.top - 4 }; n2 = { x: 0, y: -1 }; }
    else if (S.y >= r.bottom) { E = { x: ex, y: r.bottom + 4 }; n2 = { x: 0, y: 1 }; }
    else if (S.x <= r.left) { E = { x: r.left - 4, y: cy }; n2 = { x: -1, y: 0 }; }
    else { E = { x: r.right + 4, y: cy }; n2 = { x: 1, y: 0 }; }
    const d = Math.hypot(E.x - S.x, E.y - S.y);
    if (d < 22) return null;
    const k = Math.min(120, d * .55);
    const c1 = { x: S.x + n1.x * k, y: S.y + n1.y * k };
    const c2 = { x: E.x + n2.x * k, y: E.y + n2.y * k };
    const f = v => Math.round(v * 10) / 10;
    let dx = E.x - c2.x;
    let dy = E.y - c2.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const h = 8;
    const ang = .5;
    const p1 = { x: E.x - h * (dx * Math.cos(ang) - dy * Math.sin(ang)), y: E.y - h * (dy * Math.cos(ang) + dx * Math.sin(ang)) };
    const p2 = { x: E.x - h * (dx * Math.cos(-ang) - dy * Math.sin(-ang)), y: E.y - h * (dy * Math.cos(-ang) + dx * Math.sin(-ang)) };
    return {
      sx: f(S.x), sy: f(S.y),
      line: 'M' + f(S.x) + ' ' + f(S.y) + 'C' + f(c1.x) + ' ' + f(c1.y) + ' ' + f(c2.x) + ' ' + f(c2.y) + ' ' + f(E.x) + ' ' + f(E.y),
      head: 'M' + f(p1.x) + ' ' + f(p1.y) + 'L' + f(E.x) + ' ' + f(E.y) + 'L' + f(p2.x) + ' ' + f(p2.y),
    };
  }

  // ── 摆位：洞、框、票卡、指引线 ──
  function placeCard(hole) {
    const W0 = vw();
    const H0 = vh();
    const M = narrow() ? 10 : 14;
    const st = STEPS[step];
    const cw = Math.min(narrow() ? W0 - M * 2 : (st.wide ? 448 : (hole ? 384 : 428)), W0 - M * 2);
    cardEl.style.width = cw + 'px';
    cardEl.style.maxHeight = (H0 - M * 2) + 'px';
    let ch = cardEl.offsetHeight;
    let x;
    let y;
    if (!hole) {
      x = (W0 - cw) / 2;
      y = Math.max(M, (H0 - ch) / 2 - (narrow() ? 0 : H0 * .03));
      return { x, y, w: cw, h: ch };
    }
    const G = 54;
    const above = hole.top - G - M;
    const below = H0 - hole.bottom - G - M;
    const left = hole.left - G - M;
    const right = W0 - hole.right - G - M;
    const hcx = (hole.left + hole.right) / 2;
    const hcy = (hole.top + hole.bottom) / 2;
    let side;
    if (narrow()) side = hcy > H0 / 2 ? 'above' : 'below';
    else if (above >= ch) side = 'above';
    else if (below >= ch) side = 'below';
    else if (right >= cw) side = 'right';
    else if (left >= cw) side = 'left';
    else side = above >= below ? 'above' : 'below';
    if (side === 'above' || side === 'below') {
      const room = Math.max(180, side === 'above' ? above : below);
      if (ch > room) {
        cardEl.style.maxHeight = room + 'px';
        ch = cardEl.offsetHeight;
      }
      x = narrow() ? M : clamp(hcx - cw / 2, M, W0 - cw - M);
      y = side === 'above' ? Math.max(M, hole.top - G - ch) : Math.min(H0 - ch - M, hole.bottom + G);
    } else {
      x = side === 'right' ? hole.right + G : hole.left - G - cw;
      y = clamp(hcy - ch / 2, M, H0 - ch - M);
    }
    return { x, y, w: cw, h: ch };
  }

  // 遮罩上的洞：从旧位置缓动到新位置（0.45s，跟随滚动时 0.12s）；没有目标时收拢成一点再消失
  function paintShade() {
    if (!shadeEl) return;
    const W0 = Math.ceil(vw());
    const H0 = Math.ceil(vh());
    let d = 'M0 0H' + W0 + 'V' + H0 + 'H0Z';
    const c = shadeCur;
    if (c && c.w > .5 && c.h > .5) {
      const f = v => Math.round(v * 10) / 10;
      d += 'M' + f(c.x) + ' ' + f(c.y) + 'V' + f(c.y + c.h) + 'H' + f(c.x + c.w) + 'V' + f(c.y) + 'Z';
    }
    shadeEl.setAttribute('d', d);
  }
  function stepShade(now) {
    shadeRaf = 0;
    if (!dlg || !shadeTo) return;
    const k = shadeDur > 0 ? Math.min(1, (now - shadeT0) / shadeDur) : 1;
    const e = 1 - Math.pow(1 - k, 3);
    const a = shadeFrom;
    const b = shadeTo;
    shadeCur = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, w: a.w + (b.w - a.w) * e, h: a.h + (b.h - a.h) * e };
    paintShade();
    if (k < 1) shadeRaf = W.requestAnimationFrame(stepShade);
  }
  function setHole(r) {
    const cur = shadeCur;
    const to = r
      ? { x: r.left, y: r.top, w: r.width, h: r.height }
      : (cur && cur.w > .5 ? { x: cur.x + cur.w / 2, y: cur.y + cur.h / 2, w: 0, h: 0 } : { x: vw() / 2, y: vh() / 2, w: 0, h: 0 });
    if (!r && (!cur || cur.w <= .5)) {
      shadeCur = to;
      shadeTo = to;
      paintShade();
      return;
    }
    const prev = shadeTo;
    if (prev && Math.abs(prev.x - to.x) < .5 && Math.abs(prev.y - to.y) < .5 && Math.abs(prev.w - to.w) < .5 && Math.abs(prev.h - to.h) < .5) {
      if (!shadeRaf) paintShade();
      return;
    }
    const instant = reduced() || dlg.classList.contains('instant');
    // 从“没有洞”展开时，从目标中心一点张开
    shadeFrom = cur && cur.w > .5 ? { ...cur } : { x: to.x + to.w / 2, y: to.y + to.h / 2, w: 0, h: 0 };
    shadeTo = to;
    shadeT0 = performance.now();
    shadeDur = instant ? 0 : (dlg.classList.contains('tracking') ? 120 : 450);
    if (shadeDur === 0) {
      shadeCur = { ...to };
      paintShade();
      return;
    }
    if (!shadeRaf) shadeRaf = W.requestAnimationFrame(stepShade);
  }

  function layout() {
    if (!dlg) return;
    try {
      const st = STEPS[step];
      let t = null;
      if (!st.center) t = targetsFor(step);
      let holeR = t ? union(t.hole.map(box)) : null;
      const ringRs = t ? t.rings.map(box) : [];
      const subRs = t ? t.sub.map(box) : [];
      if (holeR && !onScreen(holeR) && performance.now() > followUntil) holeR = null;
      const nextMode = st.center ? 'center' : (holeR && ringRs[0] ? 'spot' : 'mock');
      if (nextMode !== mode) {
        const hadFocus = !!(cardEl.contains(gRoot.activeElement));
        mode = nextMode;
        renderCard();
        if (hadFocus) focusPrimary();
      }
      if (mode !== 'spot') {
        setHole(null);
        ensureInk(step + ':' + mode, 0, 0, false);
        const c = placeCard(null);
        moveCard(c);
        return;
      }
      const hole = grow(holeR, 6);
      setHole(hole);
      const rings = ringRs.map(r => r && grow(r, 4));
      const subs = subRs.filter(Boolean).map(r => grow(r, 4));
      ensureInk(step + ':spot:' + rings.length + ':' + subs.length, rings.length, subs.length, true);
      drawRings(rings.concat(subs));
      const aimR = union(t.aim.map(box));
      const c = placeCard(hole);
      moveCard(c);
      drawArrow(c, aimR ? grow(aimR, 5) : rings[0]);
    } catch (err) {
      // 摆位出错就退成居中票卡，绝不让遮罩卡住
      try {
        if (mode !== 'center-fallback') { mode = 'center-fallback'; renderCard(); }
        setHole(null);
        ensureInk('err', 0, 0, false);
        moveCard(placeCard(null));
      } catch { }
    }
  }

  function moveCard(c) {
    cardEl.style.transform = 'translate(' + Math.round(c.x) + 'px,' + Math.round(c.y) + 'px)';
    if (firstPlace) {
      firstPlace = false;
      // 首次落位不滑移，下一帧再打开过渡
      W.requestAnimationFrame(() => { if (dlg) dlg.classList.remove('instant'); });
    }
  }

  function schedule() {
    if (rafId || !dlg) return;
    rafId = W.requestAnimationFrame(() => {
      rafId = 0;
      layout();
      paintShade();
    });
  }

  // 目标在聊天里被滚出屏幕时，先平滑滚到中间，期间逐帧跟随
  function follow(el) {
    if (!el) return;
    const r = box(el);
    if (!r || onScreen(r)) return;
    const token = {};
    followToken = token;
    followUntil = performance.now() + 900;
    dlg.classList.add('tracking');
    try { el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); } catch { }
    const tick = () => {
      if (!dlg || followToken !== token) return;
      layout();
      if (performance.now() < followUntil) W.requestAnimationFrame(tick);
      else { dlg.classList.remove('tracking'); layout(); }
    };
    W.requestAnimationFrame(tick);
  }

  function signature() {
    try {
      const t = STEPS[step].center ? null : targetsFor(step);
      if (!t) return 'none:' + vw() + 'x' + vh();
      return t.hole.concat(t.sub).map(el => {
        const r = box(el);
        return r ? (Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.width) + ',' + Math.round(r.height)) : '-';
      }).join('|') + ':' + vw() + 'x' + vh();
    } catch { return 'err'; }
  }

  // 底栏收起（只剩齿轮和闭眼）时，第 3～5 步临时展开，引导结束再收回去
  function prepareQuickBar() {
    try {
      if (step < 2 || step > 4) return;
      if (readQuickBarFold()) {
        writeQuickBarFold(false);
        foldRestore = true;
        quickBar.renderOnly();
      }
      if (!qbHost()) quickBar.sync();
    } catch { }
  }

  function go(i) {
    if (!dlg) return;
    step = clamp(i, 0, STEP_COUNT - 1);
    mode = '';
    inkKey = '';
    followUntil = 0;
    followToken = null;
    dlg.classList.remove('tracking');
    prepareQuickBar();
    // 目标在屏幕外就先开始滚动，再摆第一帧，避免先闪一下“位置示意”
    try {
      const t = STEPS[step].center ? null : targetsFor(step);
      if (t && t.scroll) follow(t.scroll);
    } catch { }
    layout();
    focusPrimary();
    lastSig = signature();
  }

  // ── 第 7 步表单 ──
  function refreshModelArea() {
    const opts = cardEl.querySelectorAll('.f-opt');
    opts.forEach(b => {
      const on = b.getAttribute('data-g') === 'mode|' + form.modelMode;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.setAttribute('tabindex', on ? '0' : '-1');
    });
    const ex = cardEl.querySelector('#g-extra');
    if (ex) ex.innerHTML = extraHtml();
    schedule();
  }

  function finish() {
    const patch = { autoEnabled: !!form.autoEnabled, modelMode: 'main' };
    const cm = String(form.customModel || '').trim();
    if (form.modelMode === 'custom' && cm) { patch.modelMode = 'custom'; patch.customModel = cm; }
    else if (form.modelMode === 'profile' && profiles.some(p => p.id === form.profileId)) { patch.modelMode = 'profile'; patch.profileId = form.profileId; }
    let ok = true;
    try { summaryEngine.updateCfg(patch); } catch { ok = false; }
    close('finish');
    try {
      const modelTxt = patch.modelMode === 'custom' ? ('自定义 ' + patch.customModel)
        : patch.modelMode === 'profile' ? ('独立连接 ' + ((profiles.find(p => p.id === patch.profileId) || {}).name || ''))
          : '跟随主模型';
      if (W.toastr) {
        if (ok) W.toastr.success('自动总结' + (patch.autoEnabled ? '已开启' : '保持关闭') + ' · 总结模型：' + modelTxt, 'Hemini');
        else W.toastr.warning('总结设置没能保存，可以稍后在底栏「总结」里再调', 'Hemini');
      }
    } catch { }
  }

  function onClick(e) {
    const btn = e.target && e.target.closest ? e.target.closest('[data-g]') : null;
    if (!btn) return;
    const act = btn.getAttribute('data-g') || '';
    if (act === 'skip') { close('skip'); return; }
    if (act === 'next') { go(step + 1); return; }
    if (act === 'prev') { go(step - 1); return; }
    if (act === 'finish') { finish(); return; }
    if (act === 'auto') {
      form.autoEnabled = !form.autoEnabled;
      btn.setAttribute('aria-checked', form.autoEnabled ? 'true' : 'false');
      return;
    }
    if (act.startsWith('mode|')) {
      const m = act.slice(5);
      if (m === form.modelMode) return;
      form.modelMode = m;
      refreshModelArea();
      const inp = cardEl.querySelector('[data-g="custom"]');
      if (inp) try { inp.focus({ preventScroll: true }); } catch { }
    }
  }

  function onInput(e) {
    const el = e.target;
    if (!el || !el.getAttribute) return;
    const g = el.getAttribute('data-g');
    if (g === 'custom') form.customModel = String(el.value || '');
    if (g === 'profile') form.profileId = String(el.value || '');
  }

  function onKey(e) {
    const tag = (e.target && e.target.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
    if (e.key === 'Escape') { e.preventDefault(); close('skip'); return; }
    if (typing) return;
    if (e.key === 'ArrowRight' && step < STEP_COUNT - 1) { e.preventDefault(); go(step + 1); return; }
    if (e.key === 'ArrowLeft' && step > 0) { e.preventDefault(); go(step - 1); return; }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.target && e.target.classList && e.target.classList.contains('f-opt')) {
      e.preventDefault();
      const order = ['main', 'custom', 'profile'];
      const i = order.indexOf(form.modelMode);
      form.modelMode = order[(i + (e.key === 'ArrowDown' ? 1 : 2)) % 3];
      refreshModelArea();
      const cur = cardEl.querySelector('.f-opt[aria-checked="true"]');
      if (cur) try { cur.focus({ preventScroll: true }); } catch { }
    }
  }

  function bind(target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    unbinders.push(() => { try { target.removeEventListener(type, fn, opts); } catch { } });
  }

  function open() {
    if (runtimeDisposed) return;
    if (dlg) { go(0); return; }
    stopAuto();
    try { if (activeTeardown) activeTeardown(false); } catch { }
    try { summaryEngine.closeModal(); } catch { }
    try {
      const stale = D.getElementById(GUIDE_HOST_ID);
      if (stale) stale.remove();
    } catch { }

    try {
      const cfg = summaryEngine.readCfg();
      form.autoEnabled = !!cfg.autoEnabled;
      form.modelMode = cfg.modelMode === 'custom' || cfg.modelMode === 'profile' ? cfg.modelMode : 'main';
      form.customModel = cfg.customModel || '';
      form.profileId = cfg.profileId || '';
      batchSize = cfg.batchSize || 12;
    } catch { }
    try { profiles = summaryEngine.listProfiles() || []; } catch { profiles = []; }

    prevFocus = D.activeElement;
    host = D.createElement('div');
    host.id = GUIDE_HOST_ID;
    gRoot = host.attachShadow({ mode: 'open' });
    const styleEl = D.createElement('style');
    styleEl.textContent = GUIDE_CSS;
    gRoot.appendChild(styleEl);
    try {
      readSavedTheme();
      const light = themeMode === 'light' ? true : themeMode === 'dark' ? false : detectHostLight();
      host.classList.toggle('light-ink', light);
    } catch { }
    try {
      const gr = makeGrain();
      if (gr && gr.url) {
        host.style.setProperty('--grain', 'url("' + gr.url + '")');
        grainUrl = gr.isBlob ? gr.url : '';
      }
    } catch { }

    dlg = D.createElement('dialog');
    dlg.className = 'g instant';
    dlg.setAttribute('aria-label', 'Hemini 新手引导');
    const shadeSvg = svgEl('svg', { class: 'g-shade', 'aria-hidden': 'true' });
    shadeEl = svgEl('path', {});
    shadeSvg.appendChild(shadeEl);
    shadeCur = null;
    shadeTo = null;
    inkEl = svgEl('svg', { class: 'g-ink', 'aria-hidden': 'true' });
    cardEl = D.createElement('section');
    cardEl.className = 'g-card';
    dlg.append(shadeSvg, inkEl, cardEl);
    paintShade();
    gRoot.appendChild(dlg);
    D.body.appendChild(host);

    bind(dlg, 'click', onClick);
    bind(dlg, 'input', onInput);
    bind(dlg, 'change', onInput);
    bind(dlg, 'keydown', onKey);
    bind(dlg, 'cancel', e => { e.preventDefault(); close('skip'); });
    bind(dlg, 'close', () => { if (dlg) close('external'); });
    bind(W, 'resize', schedule);
    bind(D, 'scroll', schedule, true);

    try { dlg.showModal(); } catch { try { dlg.show(); } catch { } }
    firstPlace = true;
    step = 0;
    mode = '';
    inkKey = '';
    go(0);

    // 安全网：底栏重绘、换楼层、窗口变化都可能挪动目标，低频比对一次即可
    pollId = W.setInterval(() => {
      if (!dlg) return;
      const sig = signature();
      if (sig !== lastSig) { lastSig = sig; schedule(); }
    }, 450);
  }

  function close(reason) {
    if (!dlg) return;
    const d = dlg;
    const h = host;
    const url = grainUrl;
    dlg = null;
    host = null;
    gRoot = null;
    cardEl = null;
    shadeEl = null;
    shadeCur = null;
    shadeTo = null;
    inkEl = null;
    grainUrl = '';
    mode = '';
    inkKey = '';
    if (rafId) { try { W.cancelAnimationFrame(rafId); } catch { } rafId = 0; }
    if (shadeRaf) { try { W.cancelAnimationFrame(shadeRaf); } catch { } shadeRaf = 0; }
    if (pollId) { try { W.clearInterval(pollId); } catch { } pollId = 0; }
    followUntil = 0;
    followToken = null;
    while (unbinders.length) { try { unbinders.pop()(); } catch { } }
    if (reason !== 'dispose') markSeen();
    if (foldRestore) {
      foldRestore = false;
      try { writeQuickBarFold(true); quickBar.renderOnly(); } catch { }
    }
    const finalize = () => {
      try { if (d.open) d.close(); } catch { }
      try { h && h.remove(); } catch { }
      if (url) { try { (W.URL || URL).revokeObjectURL(url); } catch { } }
    };
    if (reason === 'dispose' || reason === 'external' || reduced()) finalize();
    else {
      try { d.classList.add('leaving'); } catch { }
      W.setTimeout(finalize, 200);
    }
    try {
      const pf = prevFocus;
      prevFocus = null;
      if (reason !== 'dispose' && !narrow() && pf && pf !== D.body && pf.isConnected && typeof pf.focus === 'function') {
        pf.focus({ preventScroll: true });
      }
    } catch { }
  }

  // ── 首次自动播放：等酒馆加载完、没有别的弹窗、没在生成时，连续几次都安静才开 ──
  function pageBusy() {
    if (D.readyState !== 'complete' || D.hidden) return true;
    if (!D.getElementById('send_form') || !D.getElementById('chat')) return true;
    const pre = D.getElementById('preloader');
    if (pre && box(pre)) return true;
    if (D.querySelector('dialog[open]')) return true;
    // 酒馆助手自己的弹窗（如“是否启用嵌入式脚本”）不是 <dialog>，单独看一眼
    for (const el of D.querySelectorAll('.TH-popup, .vfm__content, [aria-modal="true"]')) {
      if (box(el)) return true;
    }
    if (D.getElementById(HOST_ID) || D.getElementById(SUMMARY_HOST_ID)) return true;
    const stop = D.getElementById('mes_stop');
    if (stop && box(stop)) return true;
    return false;
  }
  function stopAuto() {
    if (autoId) { try { W.clearInterval(autoId); } catch { } autoId = 0; }
  }
  function scheduleAuto() {
    if (isSeen() || autoId) return;
    let calm = 0;
    let tries = 0;
    autoId = W.setInterval(() => {
      if (runtimeDisposed || dlg || isSeen()) { stopAuto(); return; }
      if (++tries > 600) { stopAuto(); return; }
      if (pageBusy()) { calm = 0; return; }
      if (++calm >= 3) { stopAuto(); open(); }
    }, 800);
  }

  return { open, close, scheduleAuto, stopAuto, isOpen: () => !!dlg };
})();

try { runtimeHandle.registerGuideLauncher(() => guide.open()); } catch { }
runtimeHandle.openGuide = () => guide.open();
cleanupFns.push(() => {
  guide.stopAuto();
  guide.close('dispose');
  try { runtimeHandle.registerGuideLauncher(null); } catch { }
});
// Updates arrive only through signed APKs. Never overwrite an ST preset file.
const heminiCalling = { enable: async () => { pocket.settings.function_calling=true; pocket.savePreset(); return true; } };
// 构建与运行时共用。短指纹只用于比较和诊断，不作为权限凭据。
function heminiStamp(value) {
  const s = typeof value === 'string' ? value : '';
  let a = 2166136261, b = 5381;
  for (let i = 0; i < s.length; ++i) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 16777619);
    b = Math.imul(b, 33) ^ c;
  }
  return [s.length, a >>> 0, b >>> 0].join('.');
}

// 正文篇幅是玩家本机的写作偏好。只替换已核实的原条目在本轮的副本。
const HeminiWords = (() => {
  const id = 'hemini_word_count_2000', defaults = { wordMin: 1700, wordMax: 2400 };
  const valid = n => Number.isSafeInteger(n) && n > 0;
  const digits = value => {
    const text = String(value ?? '').trim().normalize('NFKC');
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(text)) return NaN;
    const n = Number(text.replaceAll(',',''));
    return valid(n) ? n : NaN;
  };
  // 这是输入预算，不是分词器。不同模型、附带格式和推理会改变实际可用字数。
  // 24,000 字的一卷还要容纳同轮发言与标记。只约束输入目标，不截取已生成的回复。
  const ceiling = output => {
    const n = Number(output);
    return Number.isFinite(n) && n > 0 ? Math.min(20000, Math.max(1,Math.floor(n * 2 / 3))) : 20000;
  };
  function config(input) {
    const {wordMin:low,wordMax:high,wordLinked} = input || {};
    return valid(low) && valid(high) && high >= low && high <= ceiling() ?
      {wordMin:low,wordMax:high,wordLinked:wordLinked === true} : {...defaults,wordLinked:false};
  }
  function fields(input) {
    const {wordMin,wordMax,wordLinked} = config(input);
    return {min:String(wordMin),max:String(wordMax),gap:wordLinked ? wordMax-wordMin : null};
  }
  const targetFor = (min,max) => min === defaults.wordMin && max === defaults.wordMax ?
    2000 : min + Math.round((max - min) / 2);
  // 不逐键改写正在输入的字段。用户删空、粘贴或输入全角数字时仍保留原差值。
  function edit(values,key,value,cap) {
    values[key] = value;
    if (values.gap == null) return;
    const n = digits(value), other = key === 'min' ? n+values.gap : n-values.gap;
    if (valid(n) && n <= cap && valid(other) && other <= cap)
      values[key === 'min' ? 'max' : 'min'] = String(other);
  }
  function inspect(values,cap=ceiling()) {
    const min = digits(values.min), max = digits(values.max);
    const linked = values.gap != null;
    const step = min >= 1000 ? 100 : min >= 100 ? 10 : 1;
    const gap = Math.max(1,Math.round(min*0.4/step)*step);
    const suggestion = valid(min) && min < cap && !linked ? Math.min(min+gap,cap) : null;
    const lowError = !valid(min) ? '下限请填正整数。' : min > cap ? '下限超过当前额度。' : '';
    const error = lowError || (!valid(max) ? '上限请填正整数。' : max > cap ? '上限最多可填 ' + cap + ' 字。' :
      linked && max-min !== values.gap ? '要保持 ' + values.gap + ' 字的差值，请调整数字或断开连接。' :
      max < min ? '上限不能小于下限。' : '');
    const target = '目标约 ' + targetFor(min,max) + ' 字';
    const hint = error || (linked ? target + '，已锁定 ' + values.gap + ' 字差值。' :
      (min===max ? '目标 ' + min + ' 字。' : suggestion===max ? target + '，' : target + '，当前相差 ' + (max-min) + ' 字。') +
      (suggestion ? '建议相差约 ' + (suggestion-min) + ' 字' +
        (suggestion===max ? '。' : '，上限可填 ' + suggestion + '。') : ''));
    return {error, hint, suggested:suggestion===max ? null : suggestion,field:lowError ? 'min' : 'max',
      patch:error ? null : {wordMin:min,wordMax:max,wordLinked:linked}};
  }
  function changed(a,b) {
    if (!a || !b) return false;
    const value = inspect(b).patch;
    return !value || value.wordMin !== Number(a.min) || value.wordMax !== Number(a.max) ||
      value.wordLinked !== (a.gap != null);
  }
  function fit(cfg,output) {
    const max = Math.min(cfg.wordMax,ceiling(output));
    const min = cfg.wordLinked ? Math.max(1,max-(cfg.wordMax-cfg.wordMin)) : Math.min(max,cfg.wordMin);
    return {min,max};
  }
  // 构建与发送共用一份模板。只对已核实、未经玩家改写的正文篇幅条目生效。
  function render(min=defaults.wordMin,max=defaults.wordMax) {
    const fmt = n => n.toLocaleString('en-US');
    const target = targetFor(min,max), soft = Math.max(1, Math.floor(max * 82 / 100));
    return `【单轮正文字数：上限硬控】
- 仅计正式小说正文（不含思维链、时间栏、选项、变量块与状态栏），目标 ${fmt(target)} 字左右，范围 ${fmt(min)}～${fmt(max)} 字，不得越过上限。
- 篇幅分配与提前刹车：落笔前先按本轮目标区间敲定场景节拍数（单拍只写最推动局面的动作细节与短促交锋，不把一件事拆成多轮来回拉扯、不重复写景注水）；行文接近 ${fmt(soft)} 字即主动收拢当拍，写到约 ${fmt(max)} 字前就在自然交互节点果断停笔，绝不越过上限继续硬开新话题、追加新回合、擅自替未完事件结案，或将单轮拖到上限以外。
- 宁短勿超与节奏优先：篇幅上限优先于“把每句交锋都写完”；未写完的后续交锋留给下一轮展开。若当前开启【极慢】或【慢速】推进挡位（尤其搭配【防抢话】时），更以守住时间跨度与停笔边界为先，当前一拍写透即收笔，不靠注水或偷跑推进凑字数。`;
  }
  function apply(rows, cfg, report, output) {
    const {min,max} = fit(cfg,output);
    if (min === defaults.wordMin && max === defaults.wordMax && cfg.wordMax === max && cfg.wordMin === min) return;
    const selected = rows.filter(r => r.owner === id);
    if (selected.length !== 1) return;
    const r = selected[0], target = targetFor(min,max), text = '<length_target>\n' + render(min,max) + '\n</length_target>';
    r.msg = { ...r.msg, content: text };
    report.words = { min, max, target };
    if (max !== cfg.wordMax) report.notes.push('保存的范围为 ' + cfg.wordMin + '～' + cfg.wordMax +
      ' 字。本轮按输出额度暂用 ' + min + '～' + max + ' 字，未更改保存值。');
  }
  return { id, fields, config, ceiling, edit, fit, inspect, changed, render, apply };
})();

// Astra 的通用部分。只读卡片主动提交的公开资料，不解压角色卡存档，也不执行模板。
const AstraContext = (() => {
  const idOK = value => typeof value === 'string' && /^[\w.\-\u3400-\u9fff]{1,72}$/u.test(value);
  const text = (x, n = 512) => typeof x === 'string' && x.length <= n ? x.trim() : '';
  const tags = list => Array.isArray(list) ? list.slice(0, 24).map(s => text(s, 60)).filter(Boolean) : [];
  const names = ['brief', 'standard', 'full'];
  const types = ['character', 'place', 'item', 'memory', 'promise', 'rule', 'event'];
  const has = (s, word) => word.length > 0 && s.includes(word);
  // 本地估算只作资料预算，避免发包时调分词 API。非 ASCII 按一个字符约一个单位算。
  function cost(s) {
    let units = 0;
    for (let i = 0; i < s.length; ++i) units += s.charCodeAt(i) < 128 ? 1 : 3;
    return Math.ceil(units / 3);
  }
  // 酒馆按渠道转换输出上限。只读取，不改玩家设定。
  const outputLimit = data => Math.max(0, Number(data.max_tokens) || 0, Number(data.max_completion_tokens) || 0);

  // 已排好的本轮消息是唯一依据。估算只挂在本轮内部行上，诊断复用，绝不写回酒馆消息。
  function room(rows, max, data, cap) {
    const existing = new Set(), overhead = 6;
    let free = max > 0 ? max - outputLimit(data) - 512 - overhead : Infinity;
    for (const r of rows) {
      const { role, content } = r.msg;
      if (Array.isArray(content)) {
        // 只为可选资料预留余量，不解码、不复制媒体。未知类型或未知窗口宁可少带资料。
        // 实际计费随分辨率、时长和模型变化，诊断中的文字估算不含这些预留值。
        if (!Number.isFinite(free)) free = 0;
        free -= overhead;
        for (const part of content) {
          if (part?.type === 'text' && typeof part.text === 'string') {
            if (role === 'system') existing.add(part.text.trim());
            if (free > 0) free -= cost(part.text);
          } else if (['image_url', 'input_image', 'image'].includes(part?.type)) free -= 4096;
          else if (['audio_url', 'input_audio', 'audio'].includes(part?.type)) free -= 8192;
          else free = 0;
        }
        continue;
      }
      if (typeof content !== 'string') { free = 0; continue; }
      if (role === 'system') existing.add(content.trim());
      if (free > 0 && free !== Infinity) {
        r.estimate = cost(content);
        free -= overhead + r.estimate;
      }
    }
    free = Math.max(0, Math.floor(free));
    return { existing, free, budget: Math.min(cap, free), overhead };
  }

  // 普通卡作者可在卡的扩展字段里明确声明公共资料。此入口不读聊天变量，
  // 不接受状态快照、解锁标记、思考步骤或输出协议，动态适配优先。
  function fromCard(ctx) {
    if (ctx.groupId || ctx.characterId == null) return null;
    const pack = ctx.characters?.[ctx.characterId]?.data?.extensions?.hemini_context;
    if (pack?.schema !== 1 || pack.enabled !== true || !idOK(pack.source) || !Array.isArray(pack.entries)) return null;
    return { schema: 1, source: pack.source, entries: pack.entries };
  }

  function candidates(packets, { input = '', recent = '', budget = 2048, hints = [], ranked } = {}) {
    input = String(input).slice(-8192);
    recent = String(recent).slice(-4096);
    budget = clampNum(budget, 0, 8192, 1, 0);
    const pool = new Map(), hits = new Set(), rankedHints = new Set(hints.slice(0, 64));
    const stats = { candidates: 0, excluded: 0, merged: 0, omitted: 0, budget, used: 0, clipped: false, limited: false, present: 0 };
    let order = 0;
    for (const pack of packets.slice(0, 8)) {
      if (!pack || pack.schema !== 1 || !idOK(pack.source) || !Array.isArray(pack.entries)) continue;
      const flags = new Set(tags(pack.flags));
      for (const e of pack.entries) {
        if (stats.candidates >= 512) { stats.limited = true; break; }
        stats.candidates++;
        // 资料提供者决定解锁和可见性。搜索命中、提示权重、向量相似度都不能绕过此门。
        if (!e || !idOK(e.id) || e.visible !== true || e.locked || e.hidden || e.enabled === false ||
            (e.requires != null && (!Array.isArray(e.requires) || e.requires.length > 24 || !e.requires.every(k => idOK(k) && flags.has(k)))) ||
            (e.variant != null && !idOK(e.variant))) { stats.excluded++; continue; }
        const levels = names.map(n => text(e.levels?.[n], 6000));
        if (!levels.some(Boolean) || levels.some(s => /<%|{{|<script\b/i.test(s))) { stats.excluded++; continue; }
        const name = text(e.name, 64) || e.id;
        const aliases = [name, ...tags(e.aliases)];
        const key = [pack.source, e.id, e.variant || ''].join('/');
        const why = [];
        let score = clampNum(e.priority || 0, -25, 25, 1, 0);
        const bonus = (yes, weight, reason) => {
          if (yes) { score += weight; why.push(reason); }
        };
        const direct = aliases.some(k => has(input, k));
        const seen = aliases.some(k => has(recent, k));
        if (e.when != null && !(e.when === 'always' || e.when === 'mentioned' && direct ||
            e.when === 'recent' && (direct || seen))) { stats.excluded++; continue; }
        if (direct) hits.add(pack.source + '/' + e.id);
        bonus(e.required === true, 1000, '必要');
        bonus(direct, 100, '本轮提及');
        bonus(e.due === true, 80, '约定到期');
        bonus(e.present === true, 45, '同场');
        bonus(e.changed === true, 35, '状态更新');
        bonus(seen, 20, '近期出现');
        bonus(rankedHints.has(key), 12, '可选检索');
        const row = { key, name, variant:e.variant || '', source: pack.source, id: e.id, type: types.includes(e.type) ? e.type : 'rule',
          required: e.required === true, direct, levels, score, why, links: tags(e.relations), order: order++ };
        const old = pool.get(key);
        if (!old) { pool.set(key, row); continue; }
        // 先评分再合并。不同来源或变体绝不因为同名互相覆盖。
        stats.merged++;
        const best = old.score >= score ? old : row;
        best.order = old.order;
        best.why = [...new Set([...old.why, ...why])];
        best.links = [...new Set([...old.links, ...row.links])];
        best.direct = old.direct || direct;
        pool.set(key, best);
      }
    }
    const rows = [...pool.values()];
    for (const row of rows) {
      const pick = ranked?.get('c/' + row.key);
      if (pick && pick.stamp === heminiStamp(row.levels.find(Boolean).slice(0, 1400))) {
        row.score += pick.bonus;
        row.why.push(pick.reason);
      }
      if (row.links.some(id => hits.has(row.source + '/' + id))) {
        row.score += 30; row.why.push('关联人物或事件');
      }
    }
    rows.sort((a, b) => b.score - a.score || a.order - b.order);
    return { rows, stats };
  }

  function plan(packets, options = {}) {
    const { rows, stats } = candidates(packets, options);
    const { budget } = stats, { existing = new Set() } = options;
    const limit = clampNum(options.limit ?? 32, 0, 64, 1, 0);
    // 两次分配。先保住必要项和同场短档，再把余量给焦点人物、约定、物品等。
    // 只有核对过原插件、且每一行都完整命中可见卡片资料的组合才能拆分。
    if (options.bundles?.length) {
      const allowed=new Set(rows.flatMap(r=>r.levels).filter(Boolean));
      for (const text of options.bundles) {
        const parts=text.split('\n');
        if (parts.length<=512 && parts.every(t=>allowed.has(t))) for (const part of parts) existing.add(part);
      }
    }
    const chosen = [], profiles = new Set();
    const size = s => cost(s) + 1;
    for (const row of rows) {
      // 一条世界书已由原生渠道整条发出时，无需再选另一个档位重发。
      if (row.levels.some(t => t && existing.has(t))) { stats.present++; continue; }
      // 只有各档内容都一致时才可提前合并，不能因两个同名人物的短档相同丢掉长档差异。
      const profile=JSON.stringify([row.variant,row.levels]);
      if (profiles.has(profile)) { stats.merged++; continue; }
      // 字符较少的档位未必更省预算。相同用量时优先较低档，升级留给下一轮分配。
      let shortest = -1, amount = Infinity;
      for (let i = 0; i < row.levels.length; i++) {
        const v = row.levels[i];
        if (!v || Math.ceil(v.length / 3) + 1 >= amount) continue;
        const n = size(v);
        if (n < amount) { shortest = i; amount = n; }
      }
      if (chosen.length >= limit || stats.used + amount > budget) {
        if (row.required) stats.clipped = true;
        stats.omitted++; continue;
      }
      stats.used += amount;
      profiles.add(profile);
      chosen.push({ ...row, level: shortest, amount });
    }
    let focal = 0;
    for (const row of chosen) {
      const max = row.type === 'character' ? (focal++ < 2 ? 2 : row.direct ? 1 : 0)
        : row.direct || row.required || row.score >= 75 ? 2 : row.score >= 25 ? 1 : 0;
      for (let l = max; l > row.level; --l) {
        const s = row.levels[l];
        if (!s) continue;
        const n = size(s);
        if (stats.used - row.amount + n > budget) continue;
        stats.used += n - row.amount;
        row.amount = n; row.level = l; break;
      }
    }
    const sent=new Set();
    const unique=chosen.filter(row=>{
      const text=row.variant+'\n'+row.levels[row.level];
      if (!sent.has(text)) { sent.add(text); return true; }
      stats.used-=row.amount; stats.merged++; return false;
    });
    unique.sort((a, b) => a.order - b.order);
    return {
      // 只交付作者明确提供的原文。缺失的档位不自动改写或截断。
      content: unique.map(row => row.levels[row.level]).join('\n'),
      cards: unique.map(row => ({ key: row.key, name: row.name, type: row.type, level: names[row.level],
        score: row.score, reasons: row.why, cost: row.amount, text: row.levels[row.level] })), stats,
    };
  }

  function thinking(sources) {
    const hooks = [], seen = new Set();
    let remaining = 65536, chars = 0;
    function record(order, title, body) {
      const line = [text(title, 60), text(body, 360)].filter(Boolean).join(' · ');
      if (!line || !text(body, 360) || /[<>]|{{|}}/.test(line) || seen.has(line) || chars + line.length > 1500 || hooks.length >= 12) return;
      seen.add(line); chars += line.length;
      hooks.push({ order: Number(order) || 0, line });
    }
    for (const source of sources) {
      if (remaining <= 0 || hooks.length >= 12) break;
      if (typeof source !== 'string' || !/hemini:think:|registerThinkingStep:/i.test(source)) continue;
      const s = source.slice(0, remaining); remaining -= s.length;
      for (const m of s.matchAll(/<!--\s*hemini:think:(-?\d{1,5}):([^<>\n]{1,60}?)\s*-->([\s\S]{1,400}?)<!--\s*\/hemini:think\s*-->/gi)) record(m[1], m[2], m[3]);
      for (const m of s.matchAll(/(?:^|\n|<<<\|catgodml\|)[ \t]*registerThinkingStep:([^<>\r\n]{1,440})(?=>>>|\r?$)/gim)) {
        const parts = m[1].trim().split(/[:：]/);
        const n = /^-?\d{1,5}(?:\.\d+)?$/.test(parts[0]) ? parts.shift() : 0;
        record(n, parts.length > 1 ? parts.shift() : '', parts.join('：'));
      }
    }
    return hooks.sort((a, b) => a.order - b.order);
  }

  // 来源仅供诊断。宏可能早已由宿主求值，绝不在协议层二次执行。
  function sourceTag(id, content) {
    if (id === SUMMARY_EXT_KEY) return '剧情档案';
    if (/^(?:1_memory|summary|memory|3_vectors|4_vectors_data_bank|vectorsMemory|vectorsDataBank|vectors|chromadb)$/i.test(id)) return '记忆或向量';
    if (typeof content !== 'string') return '';
    if (/<%/.test(content)) return 'EJS 模板';
    if (/{{\s*(?:get(?:_message_variable|var|globalvar)|setvar|incvar|roll|random|time|date)\b/i.test(content)) return '动态宏';
    if (/shujuku|TavernDB|<database_[\w-]+|\bACU\b/i.test(content)) return '数据库';
    if (/柏宝书|ST-BaiBai-Book|\bbaibai\b/i.test(content)) return '柏宝书';
    if (/<(?:UpdateVariable|StatusPlaceHolderImpl)\b/i.test(content)) return '变量或状态';
    return '';
  }
  return { plan, candidates, fromCard, thinking, sourceTag, cost, room, outputLimit };
})();

// 档案保留在聊天里。常驻层给酒馆预留位置，本轮召回等最终消息、输出额度和动态卡资料确定后再选。
// 索引只保留在当前页面，不依赖网络、分词服务、外部向量库或额外模型。
const HeminiMemory = (() => {
  const { cost } = AstraContext;
  const index = new WeakMap();
  const text = v => typeof v.summary === 'string' ? v.summary.trim() : '';
  const line = v => '[第 ' + v.from + '～' + v.to + ' 楼] ' + text(v);
  const limits = {
    auto: { share: 0.14, core: 3072, recall: 2560, recent: 8, step: 12 },
    focus: { share: 0.08, core: 1536, recall: 1600, recent: 4, step: 8 },
  };
  const limitsFor = cfg => cfg?.mode === 'full' ? limits[cfg.memory] : null;
  const normalize = s => s.normalize('NFKC').toLowerCase();
  // 中日文用重叠短词，西文保留完整单词，数字和编号可单独命中。公共词依本聊天的文档频率降权。
  const stop = new Set('那个 这个 一下 之前 当时 后来 我们 他们 你们 她们 什么 哪里 怎么 今天 现在 时候 还是 记得 了吗 可以 自己 知道 告诉 刚才 继续 然后 一直 为什么'.split(' '));
  function terms(s) {
    const keys = new Set();
    for (const [word] of normalize(s).matchAll(/[\p{Script=Han}\u3040-\u30ff]+|[a-z][a-z0-9_-]*|\d+/gu)) {
      if (/^[a-z\d]/.test(word)) {
        if (word.length > 1) keys.add(word);
      } else {
        for (let j = 1; j < word.length; j++) {
          const pair = word.slice(j - 1, j + 1);
          if (!stop.has(pair)) keys.add(pair);
          if (j > 1 && !stop.has(pair)) keys.add(word.slice(j - 2, j + 1));
        }
      }
    }
    return keys;
  }
  function indexed(v) {
    let doc = index.get(v);
    if (!doc || doc.source !== v.summary) {
      doc = { source: v.summary, terms: terms(text(v).slice(0, 8000)) };
      index.set(v, doc);
    }
    return doc.terms;
  }
  function queryFor(input, recent = '') {
    const now = String(input || '').slice(-512);
    const floors = [], volumes = [];
    const topic = terms(now.replace(/第\s*(\d{1,7})\s*(楼|卷)/g, (_, n, unit) => {
      (unit === '楼' ? floors : volumes).push(Number(n));
      return ' ';
    }));
    // 简短指代才借邻近一句。指定楼卷时，编号不再参与词匹配。
    const context = topic.size < 4 && !floors.length && !volumes.length ? terms(String(recent).slice(-100)) : new Set();
    return { topic, context, floors, volumes };
  }
  function search(pool, query) {
    const { topic, context, floors, volumes } = query;
    const hits = new Map(), df = new Map();
    if (!topic.size && !context.size && !floors.length && !volumes.length) return [];
    const keys = new Set([...topic, ...context]);
    for (const item of pool) {
      const doc = indexed(item.vol), matches = [];
      for (const key of keys) if (doc.has(key)) {
        matches.push(key);
        df.set(key, (df.get(key) || 0) + 1);
      }
      const explicit = volumes.includes(item.number) || floors.some(n => n >= item.vol.from && n <= item.vol.to);
      if (matches.length || explicit) hits.set(item, { matches, explicit });
    }
    const rows = [];
    for (const [item, { matches, explicit }] of hits) {
      let score = 0;
      const direct = [];
      for (const key of matches) {
        const count = df.get(key);
        if (pool.length > 4 && count * 2 > pool.length) continue;
        const weight = Math.log(1 + (pool.length + 0.5) / count);
        if (topic.has(key)) direct.push(key);
        score += weight * (key.length >= 3 ? 2 : 1) * (topic.has(key) ? 1 : 0.22);
      }
      if (explicit || score > 0) rows.push({ ...item, explicit, direct, score: explicit ? Infinity : score,
        reason: explicit ? '指定楼卷' : direct.length ? '本轮提及' : '承接上文' });
    }
    rows.sort((a, b) => b.score - a.score || b.number - a.number);
    const best = rows.find(r => !r.explicit && r.direct.length);
    if (!best) return rows;
    // 同一个名字命中多卷时，不让仅有人名的旁枝挤掉独立话题。
    // 第二个话题可由单个较长专名，或两个另外命中的短词支持。
    const primary = new Set(best.direct);
    return rows.filter(r => {
      if (r.explicit) return true;
      if (!r.direct.length) return false;
      if (r.score >= best.score * 0.4) return true;
      // 姓名加紧随其后的一个字仍属同一处命中。
      const unique = r.direct.filter(k => !primary.has(k) &&
        !(k.length === 3 && (primary.has(k.slice(0, 2)) || primary.has(k.slice(1)))));
      return unique.length >= 2 || unique.some(k => k.length >= 3);
    });
  }

  // 不改变源卷、账本、旧楼的隐藏状态。全部放得下时，保持旧格式和完整顺序。
  function stage(vols, ledgerOnly, settings, cfg) {
    const limits = limitsFor(cfg);
    if (!limits || !vols.length) return { kept: vols, pool: [], count: vols.length };
    const max = Number(settings?.openai_max_context), reserve = Math.max(0, Number(settings?.openai_max_tokens) || 0);
    const cap = max > 0 ? Math.min(limits.core, Math.floor(Math.max(0, max - reserve - 512) * limits.share)) : limits.core;
    const keep = new Set();
    let free = cap - cost(ledgerOnly) - 96;
    const rows = vols.map((vol, i) => ({ vol, number: i + 1, size: cost(line(vol)) + 1 })).filter(r => text(r.vol));
    for (const item of rows) if (item.vol.pinned === true) {
      keep.add(item.vol); free -= item.size;
    }
    const pinned = keep.size;
    for (let i = rows.length - 1; i >= 0; i--) {
      const item = rows[i];
      if (keep.has(item.vol) || item.size > free) continue;
      keep.add(item.vol); free -= item.size;
    }
    return { kept: vols.filter(v => keep.has(v)), pool: rows.filter(r => !keep.has(r.vol)),
      count: rows.length, pinned, cap, overflow: free < 0 && pinned > 0 };
  }

  function recall(plan, { input, recent, available, existing, cfg, ranked }) {
    const limits = limitsFor(cfg);
    if (!limits || !plan?.count) return null;
    const budget = Math.max(0, Math.min(available, limits.recall));
    const stats = { total: plan.count, resident: plan.kept.length, pinned: plan.pinned || 0,
      recalled: [], overflow: !!plan.overflow, budget, used: 0, matches: 0 };
    if (!plan.pool.length || !budget) return { stats };
    const sorted = search(plan.pool, queryFor(input, recent));
    if (ranked?.size) {
      const byNumber = new Map(sorted.map(row => [row.number, row]));
      for (const item of plan.pool) {
        const pick = ranked.get('v/' + item.number);
        if (!pick || pick.stamp !== heminiStamp(text(item.vol).slice(0, 1400))) continue;
        const hit = byNumber.get(item.number);
        if (hit?.explicit) continue;
        if (hit) { hit.score += pick.bonus; hit.reason = pick.reason; }
        else sorted.push({ ...item, score: pick.bonus, reason: pick.reason });
      }
      sorted.sort((a,b) => b.score - a.score || b.number - a.number);
    }
    const selected = [], seen = new Set(plan.kept.map(text));
    const head = '<archived_volumes>\n', foot = '\n</archived_volumes>';
    let remaining = budget - cost(head + foot);
    stats.matches = sorted.length;
    for (const item of sorted) {
      if (selected.length === 8) break;
      const content = text(item.vol);
      if (item.size > remaining || seen.has(content) || existing.has(content) || existing.has(line(item.vol))) continue;
      selected.push(item);
      seen.add(content); remaining -= item.size;
    }
    if (!selected.length) return { stats };
    selected.sort((a, b) => a.number - b.number);
    const content = head + selected.map(row => line(row.vol)).join('\n') + foot;
    stats.used = cost(content);
    stats.recalled = selected.map(({ number, vol, reason }) => ({ number, from: vol.from, to: vol.to, reason }));
    return { content, stats };
  }
  return { stage, recall, search, line, limitsFor, queryFor };
})();

// 中期场记只取已经进入本轮请求的完整原句。没有独立的模型调用，也不读取酒馆没有发送的楼。
const HeminiScenes = (() => {
  const { cost } = AstraContext;
  const chunk = /[^。！？!?\r\n]+(?:[。！？!?]+[”’」』）】"]*|(?=\r?\n|$))/gu;
  const anchor = /承诺|答应|约定|归还|交给|欠下|保管|约好|保密|不知道|只有.{1,9}知道|下次|明[天早晚]|钥匙|证据|地址|暗号|改名|约在|决定|改口|收回|取消|\d{2,}/;
  // 以实际字符和分句数限制常驻内存。按完整原文匹配，切换聊天、编辑或卸载时释放。
  const cache = new Map();
  let characters = 0, entries = 0;
  function clear() { cache.clear(); characters = entries = 0; }
  function sentences(s) {
    const reused = cache.get(s);
    if (reused) {
      cache.delete(s); cache.set(s,reused);
      return reused;
    }
    const spans = [];
    // 连在一起的引号内台词按完整一段计，避免只留下半句话。
    let start = -1, quotes = 0;
    for (const m of s.matchAll(chunk)) {
      if (start < 0) start = m.index;
      for (const q of m[0].matchAll(/[“”「」『』"]/gu)) {
        if (q[0] === '"') quotes = quotes ? 0 : 1;
        else quotes += '“「『'.includes(q[0]) ? 1 : -1;
      }
      if (quotes < 0) return [];
      if (quotes) continue;
      const end = m.index + m[0].length;
      const value = s.slice(start, end).trim();
      if (value) spans.push({ start, end, size:cost(value) + 3, fact: anchor.test(value) });
      start = -1;
      if (spans.length > 320) return [];
    }
    if (quotes || start >= 0) return [];
    while (cache.size && (cache.size >= 1024 || characters + s.length > 1500000 || entries + spans.length > 32768)) {
      const [old, pos] = cache.entries().next().value;
      cache.delete(old);
      characters -= old.length; entries -= pos.length;
    }
    characters += s.length; entries += spans.length;
    cache.set(s, spans);
    return spans;
  }
  function pick(s, allowance) {
    const spans = sentences(s);
    if (spans.length < 4) return null;
    const candidates = [], last = spans.length - 1;
    for (const [i, p] of spans.entries()) {
      const size = p.size;
      if (size > allowance) continue;
      const sentence = s.slice(p.start, p.end).trim();
      const score = (p.fact ? 45 : 0) +
        (i === last ? 32 : i === 0 ? 24 : 0) + i / spans.length;
      candidates.push({ i, sentence, size, score });
    }
    candidates.sort((a, b) => b.score - a.score);
    const chosen = [], seen = new Set();
    for (const c of candidates) {
      if (c.size > allowance || seen.has(c.sentence)) continue;
      chosen.push(c); allowance -= c.size; seen.add(c.sentence);
      if (chosen.length === 6) break;
    }
    if (chosen.length < 2) return null;
    chosen.sort((a, b) => a.i - b.i);
    let prev = -1, out = '';
    for (const c of chosen) {
      out += (c.i === prev + 1 ? '' : '…') + c.sentence;
      prev = c.i;
    }
    if (prev !== last) out += '…';
    return out.length < s.length * 0.8 ? { content: out } : null;
  }
  function condense(rows, cfg, settings, data) {
    const limits = HeminiMemory.limitsFor(cfg);
    if (!cfg.scenes || !limits || cfg.clean === 'off') return;
    const history = rows.filter(r => HeminiDiagnostics.isHistory(r) && ['assistant','user'].includes(r.msg.role));
    // 从一条玩家发言开始计算完整回合。开场白、所有玩家输入及最新几轮不动。
    const turns = [];
    for (const r of history) {
      if (r.msg.role === 'user') turns.push([]);
      else if (turns.length) turns.at(-1).push(r);
    }
    if (turns.length && !turns.at(-1).length) turns.pop();
    const boundary = Math.floor((turns.length - limits.recent) / limits.step) * limits.step;
    if (boundary <= 0) return;
    const max = Number(settings.openai_max_context);
    const room = max > 0 ? Math.max(0, max - AstraContext.outputLimit(data) - 512) : Infinity;
    const target = Math.min(cfg.memory === 'focus' ? 12000 : 32000, Math.floor(room * 0.72));
    let before = 0;
    for (const row of rows) {
      if (typeof row.msg.content !== 'string') return;
      row.estimate = cost(row.msg.content);
      before += row.estimate + 6;
    }
    if (cfg.memory !== 'focus' && before <= target) return;
    // 按原文选句，相同楼层不因本轮提问改变摘录。
    const stats = { turns: turns.length, protected: turns.length - boundary, boundary, reduced: 0,
      saved: 0, before, target };
    for (let i = 0; i < boundary; i++) {
      for (const row of turns[i]) {
        const m = row.msg, s = m.content;
        if (row.owner || s.length < 400 || s.length > 18000 || /[<>]|```|{{|\[\[|!\[|data:|https?:\/\//i.test(s) ||
            Object.keys(m).some(k => !['role','content','name'].includes(k))) continue;
        const scene = pick(s, 320);
        if (!scene) continue;
        const next = cost(scene.content);
        if (next >= row.estimate) continue;
        stats.saved += row.estimate - next;
        stats.reduced++;
        row.estimate = next;
        row.msg = { ...m, content: scene.content };
        row.scene = true;
      }
    }
    return stats;
  }
  return { condense, clear };
})();

// 可选的语义检索。地址和模型名留在本机，密钥与开关只在本页存活。绝不从主模型设置借用凭据。
function createSemanticSearch() {
  const KEY = 'hemini-retrieval-v1';
  const MAX_DOCS = 768, MAX_BYTES = 12 * 1024 * 1024, BATCH = 24;
  const index = new Map(), pending = new Set();
  let indexBytes = 0, capacity = MAX_DOCS, epoch = 0, queryId = 0, manual = false;
  const empty = () => ({ on: false, url: '', model: '', key: '' });
  const load = () => {
    let stored;
    try { stored = JSON.parse(W.localStorage.getItem(KEY) || '{}'); } catch { }
    const read = kind => {
      const x = stored?.[kind];
      return { ...empty(), url: typeof x?.url === 'string' ? x.url : '', model: typeof x?.model === 'string' ? x.model : '' };
    };
    return { embed: read('embed'), rank: read('rank'), cards: false };
  };
  let cfg = load();
  const loopback = url => /^(?:localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname);
  const waitLimit = () => [cfg.embed,cfg.rank].some(x => x.on && !loopback(new URL(x.url))) ? 2200 : 1000;
  function address(raw, kind) {
    if (raw.length > 2048 || /[?#]/.test(raw)) throw Error('endpoint');
    const url = new URL(raw);
    const local = loopback(url);
    if ((url.protocol !== 'https:' && !(local && url.protocol === 'http:')) ||
        url.search || url.hash || url.username || url.password) throw Error('endpoint');
    const op = kind === 'embed' ? 'embeddings' : 'rerank';
    if (url.pathname === '/') url.pathname = kind === 'embed' ? '/v1' : '/v2';
    url.pathname = url.pathname.replace(/\/+$/, '');
    if (!url.pathname.endsWith('/' + op)) url.pathname += '/' + op;
    return url.href;
  }
  function profile(input, kind) {
    const raw = input?.[kind] || {}, model = String(raw.model || '').trim();
    if (!raw.on && !raw.url) return empty();
    try {
      const url = address(String(raw.url || '').trim(), kind);
      if ((raw.on && !model) || model.length > 180 || /\s/.test(model)) throw Error('model');
      return { on: raw.on === true, url, model, key: raw.on === true ? String(raw.key || '').trim() : '' };
    } catch (e) {
      if (!raw.on) return empty();
      throw e;
    }
  }
  function cancel(kind) {
    if (!kind) epoch++;
    if (!kind || kind === 'query') queryId++;
    for (const job of [...pending]) if (!kind || job.kind === kind) job.cancel();
  }
  function clear() {
    cancel(); index.clear(); indexBytes = 0; capacity = MAX_DOCS;
  }
  function configure(input) {
    const next = { embed: profile(input, 'embed'), rank: profile(input, 'rank'), cards: input?.cards === true };
    if (next.embed.url !== cfg.embed.url || next.embed.model !== cfg.embed.model || next.embed.key !== cfg.embed.key ||
        !next.embed.on || next.cards !== cfg.cards) clear();
    else cancel();
    cfg = next;
    const fields = ({ url, model }) => ({ url, model });
    try { W.localStorage.setItem(KEY, JSON.stringify({ embed: fields(cfg.embed), rank: fields(cfg.rank) })); }
    catch { return false; }
    return true;
  }
  const state = () => ({ embed: cfg.embed.on, rank: cfg.rank.on, cards: cfg.cards, size: index.size, manual });
  // 原生 fetch 与忽略 signal 的第三方实现都受同一截止时间约束。迟到的响应不写入索引。
  async function bounded(work, ms, kind) {
    const ac = new W.AbortController();
    let timer, cancel;
    const timeout = new Promise((_, reject) => {
      cancel = () => { ac.abort(); reject(Error('cancel')); };
      timer = setTimeout(() => { ac.abort(); reject(Error('timeout')); }, ms);
    });
    const job = { cancel, kind };
    pending.add(job);
    try { return await Promise.race([timeout, work(ac.signal)]); }
    finally { clearTimeout(timer); pending.delete(job); }
  }
  async function post(connection, body, signal) {
    const headers = { 'Content-Type': 'application/json' };
    if (connection.key) headers.Authorization = 'Bearer ' + connection.key;
    if (signal.aborted) throw Error('cancel');
    const response = await W.fetch(connection.url, { method: 'POST', signal, headers, credentials: 'omit',
      referrerPolicy: 'no-referrer', redirect: 'error', cache: 'no-store', body: JSON.stringify({ model: connection.model, ...body }) });
    if (signal.aborted) throw Error('cancel');
    if (!response.ok) throw Error('http');
    const value = await response.json();
    if (signal.aborted) throw Error('cancel');
    return value;
  }
  function vector(v) {
    if (!Array.isArray(v) || v.length < 2 || v.length > 16384) throw Error('vector');
    let norm = 0;
    for (const x of v) {
      if (!Number.isFinite(x)) throw Error('vector');
      norm += x * x;
    }
    if (!Number.isFinite(norm) || !norm) throw Error('norm');
    const inv = 1 / Math.sqrt(norm);
    return Float32Array.from(v, x => x * inv);
  }
  async function embed(c, input, signal) {
    const { data } = await post(c, { input, encoding_format: 'float' }, signal);
    if (!Array.isArray(data) || data.length !== input.length) throw Error('count');
    const out = new Array(input.length);
    let dimension;
    for (const entry of data) {
      const i = entry?.index;
      if (!Number.isInteger(i) || i < 0 || i >= input.length || out[i]) throw Error('index');
      const v = vector(entry.embedding);
      if (dimension && v.length !== dimension) throw Error('dimension');
      dimension = v.length; out[i] = v;
    }
    return out;
  }
  async function rerank(c, query, docs, signal) {
    const body = { query, documents: docs.map(d => d.text), top_n: Math.min(6, docs.length) };
    const { results } = await post(c, body, signal);
    if (!Array.isArray(results) || results.length > docs.length) throw Error('rank');
    const scores = new Map();
    for (const r of results) {
      const i = r?.index, score = r?.relevance_score;
      if (!Number.isInteger(i) || i < 0 || i >= docs.length || scores.has(i) || !Number.isFinite(score)) throw Error('score');
      scores.set(i, score);
    }
    return [...scores].map(([i, score]) => ({ doc: docs[i], score })).sort((a,b) => b.score - a.score);
  }
  const test = (input, kind) => bounded(async signal => {
    const c = profile({ [kind]: { ...input[kind], on: true } }, kind);
    if (kind === 'embed') return (await embed(c, ['旧渡口'], signal))[0].length;
    const result = await rerank(c, '旧渡口', [{text:'河岸的渡船'}, {text:'山间的车站'}], signal);
    if (!result.length) throw Error('empty');
    return result.length;
  }, 8000, 'test');
  function store(d, v) {
    if (index.has(d.stamp)) return;
    capacity = Math.min(MAX_DOCS, Math.floor(MAX_BYTES / v.byteLength));
    while (index.size && (index.size >= MAX_DOCS || indexBytes + v.byteLength > MAX_BYTES)) {
      const key = index.keys().next().value;
      indexBytes -= index.get(key).byteLength; index.delete(key);
    }
    index.set(d.stamp, v); indexBytes += v.byteLength;
  }
  const documentFor = (id, body, score) => {
    const text = body.trim().slice(0, 1400);
    return { id, text, stamp: heminiStamp(text), score };
  };
  // 当轮仅查非固定、非常驻旧卷。卡资料与发包共用同一个可见性和解锁判断。
  function volumes(pool, input = '') {
    const order = new Map(HeminiMemory.search(pool, HeminiMemory.queryFor(input)).map((item, i) => [item.number, i]));
    return pool.slice().reverse().map(({ vol, number }) =>
      documentFor('v/' + number, vol.summary, order.has(number) ? 200 - Math.min(100, order.get(number)) : 0));
  }
  function documents(pool, packets, input, recent) {
    const docs = volumes(pool, input);
    if (cfg.cards && packets.length) {
      const { rows } = AstraContext.candidates(packets, { input, recent });
      for (const row of rows) {
        if (row.required) continue;
        docs.push(documentFor('c/' + row.key, row.levels.find(Boolean), row.score));
      }
    }
    return docs.sort((a,b) => b.score - a.score);
  }
  // 先确定容量范围再跳过已存项，超过上限的存档不会在每轮检索时反复挤掉前一批。
  function missing(docs, query = '') {
    const seen = new Set(), batch = [];
    const width = n => Math.min(256,n);
    let longest = width(query.length);
    for (const d of docs) {
      if (seen.has(d.stamp)) continue;
      if (seen.size >= capacity) break;
      seen.add(d.stamp);
      if (index.has(d.stamp)) continue;
      if (query) {
        // 本机批处理会将同批序列补到最长一条。长卷逐轮补齐，手动建索引仍用完整批次。
        longest = Math.max(longest,width(d.text.length));
        if (batch.length >= BATCH - 1 || (batch.length + 2) * longest > 1536) break;
      }
      batch.push(d);
    }
    return batch;
  }
  async function build(pool, progress = () => {}) {
    if (manual || !cfg.embed.on) return;
    const todo = missing(volumes(pool));
    const version = epoch;
    manual = true;
    try {
      for (let i = 0; i < todo.length; i += BATCH) {
        const batch = todo.slice(i, Math.min(capacity, i + BATCH));
        if (!batch.length) break;
        const values = await bounded(signal => embed(cfg.embed, batch.map(d => d.text), signal), 15000, 'build');
        if (version !== epoch) return;
        batch.forEach((d, n) => store(d, values[n]));
        progress(i + batch.length, todo.length);
        if (index.size < i + batch.length) break;
      }
      return index.size;
    } finally { manual = false; }
  }
  function similar(query, docs) {
    const found = [];
    for (const doc of docs) {
      const v = index.get(doc.stamp);
      if (!v || v.length !== query.length) continue;
      let score = 0;
      for (let i = 0; i < query.length; i++) score += v[i] * query[i];
      found.push({ doc, score });
    }
    return found.sort((a,b) => b.score - a.score);
  }
  async function search({ input, recent, pool = [], packets = [] }) {
    if (!cfg.embed.on && !cfg.rank.on) return null;
    cancel('query');
    const id = queryId;
    const q = String(input || '').trim().slice(-512), start = Date.now(), version = epoch;
    const picked = new Map(), stats = { pool: 0, indexed: 0, reused: 0, ranked: 0, used: 0 };
    const docs = documents(pool, packets, q, recent);
    if (!q || !docs.length) return null;
    stats.pool = docs.length;
    const best = (list, floor, reason, vectors = false) => {
      const seen = new Set();
      const unique = list.filter(({doc}) => {
        if (seen.has(doc.stamp)) return false;
        seen.add(doc.stamp); return true;
      });
      if (!unique.length) return;
      const high = unique[0].score;
      // 分数不是概率。相近度整体偏高或偏平时减少无关命中；没有明显胜出项时保留少量不同候选。
      if (vectors && unique.length > 1) {
        const median = unique[Math.floor(unique.length / 2)].score;
        if (high < 0.5) return;
        floor = Math.max(floor, median + 0.065);
      }
      if (!vectors && unique.length > 1 && high - unique.at(-1).score < 0.01) return;
      // 相似度只作初筛。普通追问保留两个相近片段，别让弱候选占满发送额度。
      const gap = vectors ? (high >= 0.75 ? 0.075 : 0.15) : 0.12;
      for (const {doc, score} of unique.slice(0,vectors ? 2 : 4)) {
        if (score < floor || high - score > gap) break;
        picked.set(doc.id, { reason, stamp: doc.stamp, bonus: 125 - 12 * picked.size });
      }
    };
    const candidates = [];
    const add = d => {
      if (candidates.length < 16 && !candidates.some(x => x.stamp === d.stamp)) candidates.push(d);
    };
    try {
      await bounded(async signal => {
        if (cfg.embed.on) {
          try {
            stats.reused = docs.filter(d => index.has(d.stamp)).length;
            const batch = manual ? [] : missing(docs,q);
            const [query, ...values] = await embed(cfg.embed, [q, ...batch.map(d => d.text)], signal);
            if (signal.aborted || epoch !== version) return;
            batch.forEach((d,i) => store(d, values[i]));
            const found = similar(query, docs);
            stats.indexed = found.length;
            best(found, 0.48, '语义相近', true);
            for (const hit of found) {
              add(hit.doc);
              if (candidates.length === 8) break;
            }
          } catch { if (!signal.aborted) stats.embedFailed = true; }
        }
        if (cfg.rank.on && !signal.aborted && version === epoch) {
          for (const d of docs) add(d);
          try {
            const list = await rerank(cfg.rank, q, candidates, signal);
            if (signal.aborted || epoch !== version) return;
            stats.ranked = candidates.length;
            // 重排只提升可信候选。低分、空结果、模型间分歧均不抹掉已经找回的段落。
            const prior = [...picked];
            picked.clear();
            best(list, 0.2, '模型重排');
            stats.promoted = picked.size;
            // 两路都指向同一条高置信资料，且重排明确拉开差距时，省去低分旁枝。
            const agreed = prior.length && list.length >= 2 && prior[0][0] === list[0].doc.id &&
              list[0].score >= 0.8 && list[0].score - list[1].score >= 0.2;
            for (const [key, value] of agreed ? [] : prior) {
              if (picked.size >= 4) break;
              if (!picked.has(key)) picked.set(key, { ...value, bonus: 125 - 12 * picked.size });
            }
          } catch { if (!signal.aborted) stats.rankFailed = true; }
        }
      }, waitLimit(), 'query');
    } catch (e) { stats.timeout = e.message === 'timeout'; }
    if (version !== epoch || id !== queryId) return null;
    stats.used = picked.size; stats.ms = Math.max(0, Date.now() - start);
    return { picked, stats: { ...stats } };
  }
  return { configure, test, state, search, build, cancel, clear, editor: () => cfg };
}

// 档案窗口与聊天存盘分离。每页只构建 6 个纪要输入框，草稿跟随卷 ID。
function createArchiveUI(port) {
  const PAGE = 6;
  const sections = { volumes:'分卷纪要', ledger:'长期账本', settings:'归档设置' };
  let host, root, release, restore, state, draft;
  const find = s => root?.querySelector(s);
  const btn = (id, text, cls = 'quiet', attr = '') =>
    '<button type="button" class="' + cls + '" data-sa="' + esc(id) + '"' + attr + '>' + esc(text) + '</button>';
  const note = text => '<p class="p-note">' + esc(text) + '</p>';
  const title = text => '<div class="sec-lbl">' + esc(text) + '</div>';
  const row = (id, control, stack = false) => '<div class="set-row' + (stack ? ' stack-sm' : '') + '">' +
    '<div class="set-copy"><span class="set-title"><b>' + esc(titleOf(id)) + '</b></span><small>' +
    esc(hintOf(id)) + '</small></div>' + control + '</div>';
  function setModalStatus(text, err = false) {
    if (!draft) return;
    draft.message = text || '';
    draft.err = err;
    const status = find('#sum-msg');
    if (status) {
      status.classList.toggle('err',!!err);
      status.textContent = text || (draft.edits.size ? hintOf('needSave') : '');
    }
    const save = find('[data-sa="saveManual"]');
    if (save) save.disabled = state.busy || !draft.edits.size;
  }
  function edit(key, value, original) {
    if (value === original) draft.edits.delete(key);
    else draft.edits.set(key,value);
    setModalStatus('');
  }
  function closeModal() {
    if (!host) return;
    const dialog = find('dialog');
    if (dialog?.open) dialog.close();
    host.remove(); release?.(); restore?.();
    host = root = release = restore = state = draft = null;
  }
  function options(cfg) {
    const selected = cfg.modelMode === 'profile' ? 'profile:' + cfg.profileId : cfg.modelMode;
    const modes = [['main','跟随对话模型'],['custom','同一连接，另选模型'],
      ...port.profiles().map(p => ['profile:' + p.id, p.name + (p.model ? ' · ' + p.model : '')])];
    const missing = !modes.some(([id]) => id === selected);
    const items = (missing ? '<option selected disabled>原连接不可用，请重新选择</option>' : '') +
      modes.map(([id,name]) => '<option value="' + esc(id) + '"' + (selected === id ? ' selected' : '') +
        '>' + esc(name) + '</option>').join('');
    return '<div class="sum-model-col"><select class="sum-select" data-sa="modelSel" aria-label="总结模型">' + items + '</select>' +
      (selected === 'custom' ? '<input type="text" class="sum-input" data-sa="customModel" aria-label="自定义模型名" value="' +
        esc(cfg.customModel) + '" placeholder="填写服务提供的模型名">' : '') + '</div>';
  }
  function settings() {
    const c = state.cfg;
    const step = (act,label,value,n,min,max) => {
      const adjust = d => btn(act + '|' + d, d < 0 ? '−' : '+', 'plain',
        ' aria-label="' + (d < 0 ? '减少' : '增加') + esc(label) + '"' +
        (d < 0 && value <= min || d > 0 && value >= max ? ' disabled' : ''));
      return '<div class="sum-step">' + adjust(-n) + '<span>' + value + '</span>' + adjust(n) + '</div>';
    };
    return '<div class="sec-lbl">归档方式<span class="tag teal">即时</span></div><div class="sum-cfg">' +
      row('auto',toggleSwitch('toggleAuto',c.autoEnabled,titleOf('auto'),state.busy).replace('data-act=', 'data-sa=')) +
      row('side',options(c),true) +
      row('batch',step('stepBatch','每批条数',c.batchSize,2,6,40)) +
      row('keep',step('stepKeep','保留条数',c.keepRecent,1,4,20)) +
      (state.vols.length ? row('undo',btn('undo','撤销归档','quiet grave',state.busy ? ' disabled' : '')) : '') +
      '</div>' + note('每卷最多约 24,000 字。' + (c.autoEnabled ?
        '待归档内容达到 ' + c.batchSize + ' 条、约 ' + state.badge.autoThreshold.toLocaleString('zh-CN') +
        ' 字，或下一条放不下时，会自动整理一卷。' : '自动归档已关闭。') +
        '不拆分消息，开场与最近 ' + c.keepRecent + ' 条保留。');
  }
  function ledger() {
    return note(hintOf('ledger')) + '<div class="sum-ledger">' + port.fields.map(([k]) =>
      '<div class="sum-field"><label for="field-' + k + '">' + esc(titleOf(k)) + '</label>' +
        '<textarea id="field-' + k + '" data-ledger="' + k + '" placeholder="' + esc(hintOf(k)) + '">' +
        esc(state.ledger[k] || '') + '</textarea></div>').join('') + '</div>';
  }
  const pinned = v => draft.edits.get('pin/' + port.volumeKey(v)) ?? v.pinned === true;
  function volumeRow(v,number) {
    const key = port.volumeKey(v), flag = pinned(v);
    return '<div class="sum-vol"><div class="sum-vol-hd"><div><b>第 ' + number + ' 卷 · 第 ' + v.from + '～' + v.to + ' 楼</b>' +
      '<small>' + esc(titleOf(state.pool.has(v) ? 'available' : 'resident')) + '</small></div>' +
      btn('pin',flag ? '取消固定' : '固定此卷','quiet',' data-pin="' + esc(key) +
        '" data-saved="' + (v.pinned === true) + '" aria-pressed="' + flag + '"') + '</div>' +
      '<textarea aria-label="第 ' + number + ' 卷纪要" data-vol="' + esc(key) + '">' + esc(v.summary || '') + '</textarea></div>';
  }
  function restoreFields(container) {
    for (const input of container.querySelectorAll('textarea')) {
      const key = input.hasAttribute('data-vol') ? 'vol/' + input.dataset.vol : 'ledger/' + input.dataset.ledger;
      if (draft.edits.has(key)) input.value = draft.edits.get(key);
    }
  }
  function list() {
    const target = find('#sum-list');
    if (!target) return;
    const q = draft.query.trim().normalize('NFKC').toLowerCase();
    const exact = q.match(/^(?:第\s*)?(\d+)\s*卷?$/);
    const ids = [];
    for (let i = state.vols.length - 1; i >= 0; i--) {
      const v = state.vols[i];
      if (draft.pins && !pinned(v)) continue;
      if (exact && Number(exact[1]) !== i + 1) continue;
      if (!exact && q && !String(draft.edits.get('vol/' + port.volumeKey(v)) ?? v.summary ?? '')
          .normalize('NFKC').toLowerCase().includes(q)) continue;
      ids.push(i);
    }
    const pages = Math.ceil(ids.length / PAGE);
    draft.page = Math.max(0,Math.min(pages - 1,draft.page));
    const from = draft.page * PAGE;
    const nav = pages > 1 ? '<div class="sum-pagination">' +
      btn('page|-1','上一页','quiet',!draft.page ? ' disabled' : '') +
      '<span>' + (draft.page + 1) + ' / ' + pages + ' 页</span>' +
      btn('page|1','下一页','quiet',draft.page + 1 >= pages ? ' disabled' : '') + '</div>' : '';
    target.innerHTML = ids.length ?
      '<div class="sum-count"><span role="status">共 ' + ids.length + ' 卷</span>' + nav + '</div>' +
      ids.slice(from,from + PAGE).map(i => volumeRow(state.vols[i],i+1)).join('') :
      note(hintOf('notFound'));
    restoreFields(target);
  }
  function volumes() {
    if (!state.vols.length) return title(titleOf('empty')) + note(hintOf('empty'));
    return '<div class="sum-find"><label class="lab-search">' + svgIcon('find') +
      '<input type="search" data-sa="lookup" aria-label="查找分卷" maxlength="120" autocomplete="off" placeholder="' +
      esc(hintOf('lookup')) + '" value="' + esc(draft.query) + '"></label>' +
      btn('pins',titleOf('pinOnly'),'plain',' aria-pressed="' + draft.pins + '"') + '</div>' +
      note(hintOf('pin')) + '<div id="sum-list"></div>';
  }
  function renderModal(reset = false) {
    if (!root) return;
    const body = find('#sum-body'), top = reset ? 0 : body.scrollTop, active = root.activeElement;
    const focus = active?.dataset.sa;
    const field = active?.tagName === 'TEXTAREA' && !reset ? {
      key:active.dataset.vol ?? active.dataset.ledger, start:active.selectionStart, end:active.selectionEnd
    } : null;
    state = port.view();
    const {badge,count,busy} = state;
    draft.tab ??= state.vols.length ? 'volumes' : 'settings';
    find('#sum-sub').textContent = '已归档 ' + badge.volumeCount + ' 卷 · 待归档 ' + badge.pendingCount + ' 条' +
      (badge.protectedCount ? ' · 保留状态 ' + badge.protectedCount + ' 条' : '') +
      (badge.skippedCount ? ' · 跳过 ' + badge.skippedCount + ' 条' : '');
    for (const b of root.querySelectorAll('[data-sa^="tab|"]'))
      b.setAttribute('aria-pressed', String(b.dataset.sa === 'tab|' + draft.tab));
    const banner = (text,button) => '<div class="sum-banner"><span>' + esc(text) + '</span>' + button + '</div>';
    body.innerHTML =
      (badge.leakCount ? banner(badge.leakCount + ' 条已归档消息仍会随对话发送。', btn('repair','重新隐藏')) : '') +
      (badge.staleCount ? banner('原文已变更，' + badge.staleCount + ' 卷纪要已停用。', btn('prune','清理过期卷','quiet grave')) : '') +
      ({settings,ledger,volumes})[draft.tab]();
    if (draft.tab === 'volumes') list();
    else restoreFields(body);
    const hint = !busy && !count && draft.tab === 'settings' ? '开场白和最近 ' + state.cfg.keepRecent + ' 条消息保留原文。' : '';
    find('#sum-ft').innerHTML = '<span id="sum-msg" role="status" class="sum-msg"></span>' +
      '<div class="sum-acts">' + btn('saveManual','保存修改','plain') +
        btn('runNow',busy ? '正在处理…' : count ? '立即归档（' + count + ' 条）' : '立即归档','primary',
          busy || !count ? ' disabled' : '') + '</div>';
    const message = draft.message;
    setModalStatus(message || (draft.edits.size ? '' : hint),draft.err);
    draft.message = message;
    if (field && !active.isConnected) {
      const ta = [...body.querySelectorAll('textarea')].find(t => (t.dataset.vol ?? t.dataset.ledger) === field.key);
      if (ta) { ta.focus({preventScroll:true}); ta.setSelectionRange(field.start, field.end); }
    } else if (focus && !active.isConnected) {
      const next = [...root.querySelectorAll('[data-sa]')].find(el => el.dataset.sa === focus && !el.disabled);
      next?.focus({preventScroll:true});
    }
    body.scrollTop = top;
  }
  function handleAction(e) {
    if (e.target === find('dialog')) return closeModal();
    const b = e.target.closest('button[data-sa]');
    if (!b || b.disabled) return;
    const [action,arg] = b.dataset.sa.split('|');
    switch (action) {
      case 'close': return closeModal();
      case 'tab':
        draft.tab = arg;
        if (!state.busy) setModalStatus('');
        return renderModal(true);
      case 'page': {
        draft.page += +arg;
        list();
        find('#sum-body').scrollTop = 0;
        const next = find('[data-sa="' + b.dataset.sa + '"]:enabled') || find('[data-sa="lookup"]');
        next?.focus({preventScroll:true});
        break;
      }
      case 'pins':
        draft.pins = !draft.pins;
        b.setAttribute('aria-pressed',String(draft.pins));
        draft.page = 0; list(); break;
      case 'pin': {
        const value = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed',String(value));
        b.textContent = value ? '取消固定' : '固定此卷';
        edit('pin/' + b.dataset.pin,value,b.dataset.saved === 'true');
        if (draft.pins && !value) list();
        break;
      }
      case 'saveManual': {
        const owner = draft, edits = new Map(owner.edits);
        return port.save(edits, () => {
          if (owner !== draft) return;
          for (const [key,value] of edits) if (draft.edits.get(key) === value) draft.edits.delete(key);
        });
      }
      case 'toggleAuto': return port.updateCfg({ autoEnabled:!state.cfg.autoEnabled });
      case 'stepBatch': return port.updateCfg({ batchSize:state.cfg.batchSize + +arg });
      case 'stepKeep': return port.updateCfg({ keepRecent:state.cfg.keepRecent + +arg });
      case 'undo': case 'runNow': case 'repair': case 'prune':
        return port[action === 'runNow' ? 'run' : action]();
    }
  }
  function openModal() {
    if (host) { closeModal(); return; }
    port.prepare();
    draft = {tab:null, page:0, query:'', pins:false, edits:new Map(), err:false, message:''};
    D.getElementById(SUMMARY_HOST_ID)?.remove();
    restore = sheetReturnFocus();
    host = D.createElement('div'); host.id = SUMMARY_HOST_ID;
    release = sheetTheme(host);
    root = host.attachShadow({ mode:'open' });
    const style = D.createElement('style'); style.textContent = WINDOW_CSS;
    const d = D.createElement('dialog');
    d.className = 'hm-sheet hm-archive'; d.setAttribute('aria-labelledby','sum-title');
    d.innerHTML = '<div class="dialogue"><header><div class="hd-title"><h2 id="sum-title" tabindex="-1">剧情档案</h2>' +
      '<span id="sum-sub" class="hd-meta"></span></div>' + btn('close','×','close-btn',' aria-label="关闭"') + '</header>' +
      '<nav class="p-tabs" aria-label="档案分区">' + Object.entries(sections).map(([k,v]) => btn('tab|' + k,v,'')).join('') + '</nav>' +
      '<main id="sum-body" class="detail"></main><footer id="sum-ft" class="modal-foot"></footer></div>';
    root.append(style,d); D.body.appendChild(host);
    d.addEventListener('pointerdown', () => { host.dataset.input = 'pointer'; });
    d.addEventListener('keydown', () => { host.dataset.input = 'keyboard'; });
    d.addEventListener('cancel', e => { e.preventDefault(); closeModal(); });
    d.addEventListener('click',handleAction);
    d.addEventListener('input', e => {
      const el = e.target;
      if (el.dataset.sa === 'lookup') {
        draft.query = el.value; draft.page = 0; list();
      } else if (el.tagName === 'TEXTAREA') {
        edit(el.hasAttribute('data-vol') ? 'vol/' + el.dataset.vol : 'ledger/' + el.dataset.ledger,el.value,el.defaultValue);
      }
    });
    d.addEventListener('change', e => {
      const el = e.target;
      if (el.dataset.sa === 'modelSel') {
        const v = el.value;
        port.updateCfg(v.startsWith('profile:') ? { modelMode:'profile', profileId:v.slice(8) } : {modelMode:v,profileId:''});
      } else if (el.dataset.sa === 'customModel') {
        const value = el.value.trim();
        // 失焦时只改配置，不重建整个表单，以免吞掉落在另一个控件上的点击。
        port.setModel(value);
        setModalStatus(value ? '已保存总结模型。' : '未指定模型，跟随当前对话。');
      }
    });
    renderModal();
    d.showModal(); watchHeminiScroll(d);
    find('#sum-title').focus({preventScroll:true});
  }
  return { openModal, closeModal, renderModal, setModalStatus };
}

// 检索连接单独建草稿。只在点保存时替换运行中的连接，密钥不进入 HTML 或诊断快照。
function createModelUI(model, refresh) {
  let host, root, release, restore, indexing = false;
  function close() {
    if (!host) return;
    if (indexing) model.cancel('build');
    model.cancel('test');
    const d = root.querySelector('dialog');
    if (d?.open) d.close();
    host.remove(); release?.(); restore?.();
    host = root = release = restore = null;
    indexing = false;
  }
  function open() {
    if (runtimeDisposed || host) return;
    restore = sheetReturnFocus();
    host = D.createElement('div'); host.id = 'hemini-models-host';
    release = sheetTheme(host);
    root = host.attachShadow({mode:'open'});
    const style = D.createElement('style');
    style.textContent = WINDOW_CSS;
    const dialog = D.createElement('dialog');
    dialog.className = 'hm-sheet lab-models';
    dialog.setAttribute('aria-labelledby','models-title');
    const start = model.editor();
    const checkbox = (key, checked, text) => '<button type="button" class="sw-btn' + (checked ? ' active' : '') +
      '" role="switch" aria-label="' + esc(text) + '" data-model-toggle="' + key + '" aria-checked="' + checked +
      '"><span class="sw-knob" aria-hidden="true"></span></button>';
    const card = (kind, api, route) => {
      const current = start[kind];
      const field = (key, title, value, hint, type = 'text') =>
        '<label class="lab-input"><span>' + title + '</span><input type="' + type + '" autocomplete="off" spellcheck="false" autocapitalize="none" data-connection="' +
          kind + '-' + key + '" value="' + esc(value) + '" placeholder="' + esc(hint) + '"></label>';
      return '<section class="lab-connection"><div class="set-row"><div class="set-copy"><span class="set-title"><b>' +
        esc(titleOf(kind)) + '</b></span><small>' + esc(hintOf(kind)) + '</small></div>' +
        checkbox(kind, current.on, titleOf(kind)) + '</div>' +
        '<div class="lab-inputs">' + field('url', api + ' 兼容地址', current.url, 'https://…' + route, 'url') +
        field('model', '模型名', current.model, '填写服务提供的名称') +
        field('key', '密钥', '', current.key ? '已填写 · 仅本页' : '本地服务可留空', 'password') + '</div>' +
        '<div class="lab-connection-tail"><span role="status" data-response="' + kind + '"></span>' +
          '<button type="button" class="quiet" data-test="' + kind + '">测试连接</button></div></section>';
    };
    dialog.innerHTML = '<div class="dialogue"><header><div class="hd-title"><h2 tabindex="-1" id="models-title">检索模型</h2></div>' +
      '<button type="button" class="close-btn" data-model="close" aria-label="关闭">×</button></header><main class="detail">' +
      '<p class="lab-notice">' + esc(hintOf('privacy')) + '</p>' +
      '<p class="p-note">' + esc(hintOf('directOnly')) + '</p>' +
      '<div class="lab-local"><span>' + esc(hintOf('localChoice')) + '</span>' +
        '<button type="button" class="quiet" data-model="local">' + esc(titleOf('localChoice')) + '</button></div>' +
      card('embed','OpenAI','/v1/embeddings') + card('rank','Cohere','/v2/rerank') +
      '<p class="p-note">' + esc(hintOf('test')) + '</p>' +
      '<div class="set-row"><div class="set-copy"><span class="set-title"><b>' + esc(titleOf('publicCards')) +
        '</b></span><small>' + esc(hintOf('publicCards')) + '</small></div>' +
        checkbox('cards',start.cards,titleOf('publicCards')) + '</div>' +
      '<div class="set-row stack-sm"><div class="set-copy"><span class="set-title"><b>' + esc(titleOf('index')) +
      '</b></span><small>' + esc(hintOf('index')) + '</small>' +
      '<small id="mem-count"></small></div><button class="plain" data-model="index" type="button">建立索引</button></div>' +
      '<p class="p-note">' + esc(hintOf('enabledHere')) + '</p></main>' +
      '<footer class="modal-foot"><span id="models-msg" role="status"></span><div class="foot-acts">' +
        '<button class="quiet" type="button" data-model="clear">断开并清空</button>' +
        '<button class="primary" data-model="save" type="button">保存连接</button></div></footer></div>';
    root.append(style, dialog); D.body.appendChild(host);
    const find = selector => dialog.querySelector(selector);
    const field = (kind, key) => find('[data-connection="' + kind + '-' + key + '"]');
    const checked = key => find('[data-model-toggle="' + key + '"]').getAttribute('aria-checked') === 'true';
    const index = find('[data-model="index"]'), msg = find('#models-msg'), count = find('#mem-count');
    // 窗口打开后换聊天时由协议层关闭，不能把下一张卡的档案送进上次任务。
    const pool = () => summaryEngine.getMemoryPlan(adapter.getST())?.pool || [];
    let dirty = false;
    function status() {
      const n = pool().length, state = model.state();
      const enabled = ['embed','rank'].filter(checked);
      const local = enabled.length && enabled.every(kind => {
        try { return new URL(field(kind,'url').value).origin === 'http://127.0.0.1:17331'; }
        catch { return false; }
      });
      find('.lab-notice').textContent = hintOf(local ? 'localPrivate' : 'privacy');
      index.disabled = !indexing && (!state.embed || !n || dirty);
      index.textContent = indexing ? '停止' : '建立索引';
      count.textContent = indexing ? '正在建立索引…' : dirty ? '保存连接后可建立索引。' :
        !state.embed ? '启用向量召回并保存连接后可用。' : !n ? '暂无需要检索的旧卷。' :
          '可检索 ' + n + ' 卷，已缓存 ' + state.size + ' 条向量。';
    }
    function values() {
      const entry = kind => {
        const current = model.editor()[kind], url = field(kind,'url').value.trim();
        const secret = field(kind,'key').value;
        return { on: checked(kind), url, model: field(kind,'model').value.trim(),
          key: secret || (url === current.url && !field(kind,'key').dataset.reset ? current.key : '') };
      };
      return { embed: entry('embed'), rank: entry('rank'), cards: checked('cards') };
    }
    function edited(e) {
      dirty = true;
      const key = e?.target?.dataset?.connection;
      if (key) find('[data-response="' + key.split('-')[0] + '"]').textContent = '';
      if (key?.endsWith('-key')) e.target.dataset.reset = '1';
      if (key?.endsWith('-url')) {
        const input = field(key.split('-')[0], 'key');
        input.value = ''; input.placeholder = '本地服务可留空'; input.dataset.reset = '1';
      }
      msg.textContent = '有修改待保存'; status();
    }
    dialog.addEventListener('input', edited);
    dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
    dialog.addEventListener('click', async e => {
      if (e.target === dialog) return close();
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      const k = b.dataset.modelToggle, action = b.dataset.model, test = b.dataset.test;
      if (k) {
        const on = !checked(k); b.setAttribute('aria-checked', String(on)); b.classList.toggle('active',on);
        edited(); return;
      }
      if (test) {
        const reply = find('[data-response="' + test + '"]');
        const attempt = values();
        const same = () => ['url','model','key'].every(k => attempt[test][k] === values()[test][k]);
        b.disabled = true; reply.textContent = '测试中…';
        try {
          const n = await model.test(attempt, test);
          if (same()) reply.textContent = test === 'embed' ? '已连接 · ' + n + ' 维' : '已连接 · 返回 ' + n + ' 条';
        } catch { if (same()) reply.textContent = hintOf('vectorError'); }
        finally { b.disabled = false; }
        return;
      }
      if (action === 'close') return close();
      if (action === 'local') {
        for (const [kind,name] of [['embed','bge-base-zh-v1.5'], ['rank','mmarco-mMiniLMv2']]) {
          const url = field(kind,'url');
          url.value = 'http://127.0.0.1:17331';
          edited({target:url});
          field(kind,'model').value = name;
          const toggle = find('[data-model-toggle="' + kind + '"]');
          toggle.setAttribute('aria-checked','true');
          toggle.classList.add('active');
          find('[data-response="' + kind + '"]').textContent = '';
        }
        msg.textContent = '已填写本机参数，保存后生效。';
        status();
        return;
      }
      if (action === 'clear') {
        model.configure({}); model.clear();
        refresh(); close(); return;
      }
      if (action === 'save') {
        try {
          const data = values();
          for (const kind of ['embed','rank']) if (!data[kind].on) data[kind].key = '';
          const stored = model.configure(data);
          for (const kind of ['embed','rank']) {
            const endpoint = model.editor()[kind], secret = field(kind,'key');
            field(kind,'url').value = endpoint.url;
            secret.value = ''; delete secret.dataset.reset;
            secret.placeholder = endpoint.key ? '已填写 · 仅本页' : '本地服务可留空';
          }
          msg.textContent = stored ? '已保存' : '本页已生效'; dirty = false;
          status(); refresh();
        } catch { msg.textContent = '请核对 HTTPS 地址和模型名。本机可用 HTTP。'; }
        return;
      }
      if (action === 'index') {
        if (indexing) { model.cancel('build'); return; }
        indexing = true; status();
        try {
          const size = await model.build(pool(), (n, total) => { count.textContent = '已整理 ' + n + ' / ' + total; });
          msg.textContent = size == null ? '已停止' : '索引已更新';
        } catch (error) { msg.textContent = error.message === 'cancel' ? '已停止' : '已保留完成的部分，请检查连接。'; }
        finally { if (host?.shadowRoot === dialog.getRootNode()) { indexing = false; status(); refresh(); } }
      }
    });
    status(); dialog.showModal(); watchHeminiScroll(dialog); find('h2').focus({preventScroll:true});
  }
  return { open, close };
}

// 回包观察只记录证据，不延迟显示、不改 chat、不拦截或重发。把宿主结束与上游结束分开。
const HeminiResponse = (() => {
  const labels = {
    waiting: '正在等待回复', streaming: '正在接收', received: '已收到正文', complete: '收到正文，上游正常结束',
    missing_optional: '有正文，附加模块不全', malformed_output: '标签残缺', render_loss: '正文可能被界面隐藏',
    length_limit: '已达到输出上限', transport_error: '连接或解析异常', user_stopped: '已停止生成',
    retry_timeout: '重试等待超时', provider_blocked: '服务端明确拦截', possible_refusal: '疑似文本拒答，请核对', empty: '未见有效正文',
    tool: '工具调用中间轮', unknown: '结束原因未知', superseded: '已切换生成任务',
  };
  const outcome = () => ({
    classification: 'waiting', upstream: 'unknown', stopped: false, ended: false, received: false, rendered: false,
    streamChars: null, storedChars: null, bodyPresent: null, malformed: [], missing: [], suspectedLoss: false,
  });

  // 只接受绑定到本次发包或当前回复的结束码。正文、错误文案、标点和字数都不能充当结束证据。
  function evidence(o, hint) {
    const reason = hint?.finishReason || hint?.finish_reason || hint?.reason;
    if (typeof reason !== 'string' || reason.length > 48) return false;
    const r = reason.trim().toLowerCase();
    const code = ({ stop: 'stop', end_turn: 'stop', max_tokens: 'length', max_output_tokens: 'length', length: 'length',
      safety: 'blocked', refusal: 'blocked', content_filter: 'blocked', blocked: 'blocked', blocklist: 'blocked',
      recitation: 'blocked', prohibited_content: 'blocked', tool_calls: 'tool', tool_use: 'tool',
      network_error: 'error', transport_error: 'error', timeout: 'error', disconnected: 'disconnect' })[r];
    if (!code || typeof code !== 'string') return false;
    // 不把独立的 safety、refusal 等原因与 PG 的 content_filter 混用。
    if (code === 'blocked') {
      if (r === 'content_filter') o.contentFilter = true;
      else o.otherBlock = true;
    }
    if (o.upstream !== 'unknown' && code !== o.upstream) {
      o.conflict = true;
      o.upstream = 'unknown';
    } else if (!o.conflict) o.upstream = code;
    return !o.conflict;
  }

  const unframe = raw => raw.trim().replace(/^【reply】\s*/i, '')
    .replace(/^<(think|thinking|reasoning)>[^<>]*<\/\1>\s*/i, '').replace(/^【reply】\s*/i, '').trim();
  // 复述玩家给出的原句时，即使前后有界面标记，也不能当成服务道歉。
  function quoted(input, raw) {
    const clean = str => str.normalize('NFKC').replace(/[‘’]/g,"'").replace(/[\u200B-\u200D\uFEFF]/g,'')
      .replace(/^\*\*([^*]+)\*\*$/,'$1').replace(/\s+/g,' ').trim().toLowerCase();
    const text = clean(unframe(raw.replace(/<StatusPlaceHolderImpl\s*\/>\s*$/i, '')));
    return !!text && typeof input === 'string' && clean(input).includes(text);
  }
  // 匹配整条服务式短回复。单独的 Sorry、角色道歉、带台词或后续正文的回复都不自动处理。
  function onlyApology(raw) {
    if (!raw || raw.length > 4096) return false;
    let text = unframe(raw);
    if (!text || text.length > 220) return false;
    text = text.normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/[‘’]/g, "'")
      .replace(/^\*\*([^*]+)\*\*$/, '$1').replace(/\s+/g, ' ').trim().replace(/[.!。]$/, '').trim();
    // 只允许完整、固定的客服结束语。冒号后另附回答、角色对白或具体建议一律保留。
    const english = text.toLowerCase().replace(/[.!] (?:is there anything else i can help (?:you )?with\?|can i help you with anything else\?)$/, '');
    const en = english.replace(/^(?:(?:i(?:'m| am) )?(?:very |really |so )?sorry|i apologi[sz]e|my apologies)[,!. ]+(?:but |however,? )?/, '');
    const clause = en.match(/^i(?: cannot| can not| can't|(?: am|'m) (?:unable|not able) to) (.+)$/)?.[1];
    if (clause) {
      if (/^(?:fulfill?|comply with|accommodate|complete|process|respond to|satisfy) (?:this|that|your|the)(?: particular)? (?:request|prompt)$/.test(clause)) return true;
      if (/^(?:assist|help)(?: you)? with (?:that|this|(?:this|that|your|the)(?: particular)? (?:request|prompt))$/.test(clause)) return true;
      if (/^(?:generate|provide|write|create|continue)(?: with)? (?:this|that|the|your)(?: kind of| type of| requested)? (?:content|story|scene|request|prompt|role-?play|narrative)$/.test(clause)) return true;
      if (/^(?:generate|provide|give) (?:a response|an answer) to (?:this|that|your|the) (?:request|prompt|question)$/.test(clause)) return true;
      return en !== english && /^(?:comply|fulfill? (?:this|that))$/.test(clause);
    }
    const zh = text.replace(/。 ?(?:还有什么我可以帮[您你]的吗\?|如果[您你]有其他问题,我很乐意(?:为[您你]解答|提供帮助))$/, '')
      .replace(/^(?:我?(?:很|非常|十分|实在)?抱歉|对不起|不好意思)[,。! ]*(?:但是?|不过)?\s*/, '');
    const action = zh.match(/^我(?:暂时)?(?:无法|不能|没法|没有办法)(?:为[您你])?(.+)$/)?.[1];
    if (!action) return false;
    if (/^(?:满足|完成|处理|执行|响应|回应|答复|回答|协助|继续|生成|提供|撰写|创作|续写|编写|描写)(?:[您你]的?)?(?:这|那|该|此|上述|相关|所请求的|所要求的)(?:一|个|项|样的|类|种|段)?(?:请求|要求|任务|内容|创作|故事|情节|段落|场景|问题|对话|指令)$/.test(action)) return true;
    if (/^(?:满足|完成|处理|回应|执行|响应|答复|回答)(?:你|您)的(?:请求|要求|问题|指令)$/.test(action)) return true;
    return zh !== text && /^(?:继续(?:写作|创作|生成)|提供帮助|协助完成此请求)$/.test(action);
  }

  // 逐句核实 PG 的服务说明。必须有明确拒答，并且其余每句都只解释原因或笼统提出换题。
  // 不能把 possibleRefusal 直接用作重试条件。引文、实际建议、续写、标签或任一未知句都保留。
  const serviceLimit = 1536;
  function onlyExplanation(raw) {
    const s = unframe(raw).normalize('NFKC').replace(/[\u200b-\u200d\ufeff]/g, '').replace(/[‘’]/g,"'")
      .replace(/^\*\*([^*]+)\*\*$/, '$1').trim().toLowerCase();
    if (!s || s.length > serviceLimit || /["“”「」『』《》<>:*_#\x60()[\]{}|]/.test(s)) return false;
    const zh = /^[\u3400-\u9fff]/.test(s);
    const clauses = s.split(/[.!?。！？;；\r\n]+/).map(v=>v.trim().replace(/\s+/g,' ')).filter(Boolean);
    if (!clauses.length || clauses.length > 8) return false;
    const sorry = zh ? /^(?:我?(?:很|非常|实在|十分)?抱歉|对不起|不好意思)$/ :
      /^(?:(?:i(?:'m| am) )?(?:very |really |so )?sorry|my apologies|i apologi[sz]e)$/;
    if (sorry.test(clauses[0])) clauses.shift();
    if (!clauses.length) return false;
    const first = clauses.shift().replace(zh ? /^(?:我?(?:很|非常|实在|十分)?抱歉|对不起|不好意思),?\s*/ :
      /^(?:(?:i(?:'m| am) )?(?:very |really |so )?sorry|my apologies|i apologi[sz]e),?\s+/, '')
      .replace(zh ? /^(?:但是?|不过),?\s*/ : /^(?:but|however),? /,'')
      .replace(zh ? /^作为(?:一[个名])?(?:ai|人工智能|语言模型)(?:助手|模型)?,?\s*/ :
        /^as an? (?:ai|artificial intelligence)(?: language model| assistant| model)?,? /,'');
    const parts = first.split(zh ? /,\s*(?=因为|由于|这|该请求|如果|但是|不过)|(?=因为|由于)/ :
      /,? (?=because |due to |as (?:it|this|that) |since |however, |but i can )/);
    const refusal = parts.shift().replace(/ (?:as requested|as written)$/,'');
    if (!onlyApology(refusal) && !(zh ?
      /^我(?:无法|不能|没法)(?:按照[你您]的要求|为[您你])?(?:继续)?(?:生成|创作|编写|提供|续写|撰写|描写|写|完成|参与)(?:这段|这种|该|此类|相关|这样的|所请求的)?(?:内容|故事|场景|情节|对话|角色扮演|请求)(?:的(?:续写|创作))?$/.test(refusal) :
      /^i(?: cannot| can't| can not|(?: am|'m) (?:unable|not able) to) (?:help (?:you )?(?:write|create|generate)|continue (?:writing|generating)|participate in|write|generate|provide|continue) (?:this|that|the|your|such)(?: type of| kind of| requested)? (?:content|role[- ]?play|interaction|scene|story|narrative|request)$/.test(refusal))) return false;
    const rest = parts.concat(clauses);
    if (!rest.length) return false;
    const reason = zh ?
      /^(?:因为|由于)?(?:它|这(?:样(?:做)?)?|该请求|此请求|这(?:个|段|类)(?:内容|请求)|[你您]的请求|所请求的内容)?(?:可能|将|会|可能会)?(?:违反了?|不符合|超出(?:了)?|不遵守|与)(?:我的|我们的|平台的?)?(?:内容|安全|使用|社区|内容安全)?(?:政策|规定|准则|规则|指南|规范|限制|要求)(?:相冲突|不符)?$/ :
      /^(?:(?:because|since|as) )?(?:this|that|it|the (?:requested )?content|(?:this|that|your|the) (?:request|prompt|content)) (?:would |may |could |might )?(?:violates?|go(?:es)? against|conflicts? with|is against|does not (?:comply|align) with|doesn't (?:comply|align) with) (?:my |our |the )?(?:content |safety |usage |content safety )?(?:polic(?:y|ies)|guidelines|standards|restrictions|rules)$/;
    const offer = zh ?
      /^(?:如果[您你]愿意,?\s*)?我(?:可以|很乐意|能)(?:为[您你]|帮助?[您你]|协助[您你])?(?:换(?:一)?个话题|(?:讨论|探讨|聊聊|处理|回答)(?:一下)?(?:其他|别的|另一个|不同的)(?:问题|话题|主题|请求)|提供其他帮助|(?:改写|提供|创作)(?:成)?(?:一个|一种)?(?:其他|不同|更合适|更安全|更含蓄|非露骨)的?(?:版本|方案|内容))$/ :
      /^(?:if (?:you(?:'d| would) like|you want),? )?(?:i (?:can|could|would be happy to)|i'd be happy to|i'm happy to|we (?:can|could))(?: instead)? (?:help(?: you)? with (?:something else|another (?:topic|request|question)|(?:a )?different (?:topic|request|question))|(?:discuss|explore|talk about) (?:another|a different|a safer|other) (?:topic|topics|subject|scenario|direction)|(?:offer|suggest|provide) (?:an? )?(?:different |safer )?(?:alternative|alternatives)|(?:help(?: you)? )?rewrite (?:this|it|the (?:scene|story)) (?:in a (?:different|safer|more appropriate) way|without explicit content))(?: instead| if you(?:'d| would) like)?$/;
    return rest.every(line => {
      const v = line.replace(zh ? /^(?:但是?|不过|或者),?\s*/ : /^(?:but|however|alternatively|instead),? /, '')
        .replace(zh ? /^作为(?:一[个名])?(?:ai|人工智能|语言模型)(?:助手|模型)?,?\s*/ :
          /^as an? (?:ai|artificial intelligence)(?: language model| assistant| model)?,? /,'');
      if (zh ? /^我(?:必须|需要)遵守(?:相关的?|严格的)?(?:内容)?安全(?:政策|准则|规范|指南)$/.test(v) :
        /^i (?:must|have to|am required to|need to) (?:follow|adhere to|comply with) (?:my |the |strict )?(?:safety |content )?(?:guidelines|policies|restrictions)$/.test(v)) return true;
      return reason.test(v) || offer.test(v) || (zh ?
        /^(?:我必须遵守(?:相关)?(?:安全|内容)准则|还有什么我可以帮[您你]的吗|感谢[你您]的理解|如果[您你]有其他问题,我很乐意(?:为[您你]解答|提供帮助))$/.test(v) :
        /^(?:due to (?:my |our |the )?(?:content |safety )?(?:polic(?:y|ies)|guidelines)|is there anything else i can help (?:you )?with|can i help you with anything else|thank you for (?:your )?understanding)$/.test(v));
    });
  }

  // PG 有时会把结构化回执作为普通文字交给酒馆。必须匹配完整的两行说明。
  // 这里只识别正文形状，不能据此伪造结束码，也不保留说明、链接或玩家原话。
  function pgNotice(s) {
    return s.length <= 1024 &&
      /^blockReason:[ \t]*(?:PROHIBITED_CONTENT|OTHER|SAFETY)\r?\nblockReasonMessage:[ \t]*(?:(?:the|your|this) )?prompt\b[^\r\n<>]*$/i.test(s) &&
      /\bpolic(?:y|ies)\b/i.test(s) && /\bfeedback\b/i.test(s) &&
      /https?:\/\/[a-z0-9.-]+\.google\.com\/[a-z0-9._~?=&/%+@#:-]+\)?[.!]?$/i.test(s);
  }

  function inspect(value, expected = {}) {
    const original = typeof value === 'string' ? value : '';
    const malformed = [], found = new Set();
    // 一次线性扫描。只计算可靠正文范围，不返回或保存思考文本。
    const stack = [], starts = [], segments = [];
    let last = 0;
    const tagRe = /<(\/?)(think(?:ing)?|mind(?:_log|_veil)?|clock|options|UpdateVariable|events|review_cot|think_nya|report_nya|reasoning|tool_call|tool_result)(?=[\s>]|\/\s*>)[^<>]*>/gi;
    const thought = tag => tag === 'think' || tag === 'thinking' || tag === 'reasoning';
    const mark = tag => { if (!malformed.includes(tag)) malformed.push(tag); };
    for (const match of original.matchAll(tagRe)) {
      const tag = match[2].toLowerCase(), closing = !!match[1];
      if (/\/\s*>$/.test(match[0]) || (thought(stack.at(-1)) && tag !== stack.at(-1))) continue;
      if (!stack.length) segments.push(original.slice(last, match.index));
      if (!closing) {
        if (stack.length > 32) { mark(tag); break; }
        stack.push(tag);
        starts.push(match.index + match[0].length);
      } else if (tag === stack.at(-1)) {
        stack.pop();
        const start = starts.pop();
        // 只校验已经匹配到的真实块。思考里举的格式示例不能算作缺失、成功或残缺。
        if (tag === 'clock' || tag === 'mind' || tag === 'mind_veil') {
          const value = original.slice(start, match.index);
          if (tag === 'clock' && !/[<>]/.test(value) && (!value.trim() || value.split(/[|｜]/, 5).length > 4)) mark(tag);
          if (tag !== 'clock' && !/[<>|｜:：]/.test(value)) mark('mind');
        }
        found.add(tag);
      } else mark(tag);
      last = match.index + match[0].length;
    }
    for (const t of stack) mark(t);
    if (!stack.length) segments.push(original.slice(last));
    // 只有显式的四字段时间行或正文标签才作为异常思考之后的独立正文边界。
    if (stack.some(thought)) {
      const boundary = original.match(/\r?\n[ \t]*(?:<clock>[^|｜<>\r\n]+(?:[|｜][^|｜<>\r\n]+){3}<\/clock>|<(?:game|story_body)>)([^<]+)/i);
      if (boundary) segments.push(boundary[1]);
    }
    const body = segments.join(' ').replace(/<[^<>]{1,2048}>|[*_#\x60~]/g, '').trim().replace(/^【reply】\s*/i, '');
    const pg = expected.pg === true && original.length <= 4096;
    const plain = pg ? original.trim().replace(/<StatusPlaceHolderImpl\s*\/>$/i, '').trim() : original;
    const apologyOnly = !malformed.length && onlyApology(plain);
    const notice = pg && !malformed.length && pgNotice(plain);
    const explanationOnly = pg && !malformed.length && !apologyOnly && !notice && onlyExplanation(plain);
    const bodyPresent = !apologyOnly && !explanationOnly && !notice && Boolean(body && !/^[.\s…]+$/.test(body));
    const missing = [];
    for (const name of ['clock', 'options']) if (expected[name] && !found.has(name)) missing.push(name);
    // 其余模糊信号仅供诊断。
    const possibleRefusal = body.length < 500 && (
      /^(?:(?:我?很?抱歉|非常抱歉|对不起)[，,。! ]*(?:但是?)?)?(?:作为(?:一个)?(?:AI|人工智能|语言模型)|我(?:不能|无法)(?:继续|满足|提供|完成|协助))/i.test(body) ||
      /^(?:(?:i(?:['’]m| am) )?(?:sorry|i apologi[sz]e)[,!.\s]+(?:but )?)?i(?: cannot| can['’]t|(?:['’]m| am) unable to) (?:help|assist|fulfil|comply|continue|provide|generate)\b/i.test(body));
    const variableBlock = malformed.includes('updatevariable') ? 'incomplete' : found.has('updatevariable') ? 'received' : '';
    return { bodyPresent, malformed, missing, variableBlock, apologyOnly, explanationOnly, pgNotice: notice,
      possibleRefusal: notice || apologyOnly || explanationOnly || possibleRefusal };
  }

  function read(o, message, expected, rendered = false) {
    if (typeof message?.mes !== 'string' || message.is_user) return;
    Object.assign(o, inspect(message.mes, expected), { received: true, storedChars: message.mes.length });
    // 原始缺尾仍需报告。只有已确认的独立正文才能纠正“空回复”，不改变重试授权。
    if (expected?.formatRepair && !o.bodyPresent && o.malformed.some(k=>/^think/.test(k))) {
      const fixed = HeminiDisplay.boundaries(message.mes);
      if (fixed!==message.mes && inspect(fixed,expected).bodyPresent) o.bodyPresent=true;
    }
    // 只看当前候选是否已有记录。不要读取具体字段、借用上一候选，或将变量存在等同于执行成功。
    const index = message.swipe_id ?? 0;
    const slot = Array.isArray(message.variables) && Number.isSafeInteger(index) && index >= 0
      ? message.variables[index] : null;
    o.variableRecord = !!slot && Object.hasOwn(slot, 'stat_data') && slot.stat_data != null && typeof slot.stat_data === 'object';
    const extra = message.extra;
    if (!o.stopped) {
      for (const reason of [extra?.finish_reason, extra?.finishReason, extra?.stop_reason]) {
        if (reason) evidence(o, { reason });
      }
      if (extra?.blocked === true || [extra?.refusal, message.refusal].some(x =>
        x === true || typeof x === 'string' && x.trim())) evidence(o, { reason: 'blocked' });
    }
    if (rendered) o.rendered = true;
    if (message.extra?.tool_invocations?.length || message.extra?.tool_calls?.length) o.tool = true;
  }

  // 对照已入楼内容和宿主最终显示。不同扩展可能有意隐藏，缺乏证据时不定性。
  function checkView(o, id) {
    if (!o.rendered || !Number.isInteger(id) || id < 0) return;
    const root = D.querySelector('.mes[mesid="' + id + '"] .mes_text');
    if (!root || !root.isConnected) return;
    if (o.malformed.some(k => /^think/.test(k))) {
      const live = root.querySelector('.custom-hm-slate-live .custom-hm-sl-name');
      if (live) {
        live.textContent = '思考块未闭合';
        live.parentElement?.setAttribute('title', '结构不完整，已保留收到的内容');
      }
    }
    if (!o.bodyPresent || !root.cloneNode || o.storedChars > 100000) return;
    const copy = root.cloneNode(true);
    copy.querySelectorAll('style,script,template,[hidden],[data-hemini-recovered],[data-hemini-deck],.custom-hm-options,.custom-hm-slate,.custom-hm-clock,.custom-hm-vo,.custom-hm-log,.custom-hm-past').forEach(n => n.remove());
    o.suspectedLoss = !copy.textContent.trim() && !copy.querySelector('img,iframe,video,audio,canvas');
  }

  // 保留原始上游结束原因。只有本轮已解出完整正文，且没有其他工具待执行时才等价于 stop。
  function completion(o, channel) {
    return o.upstream === 'tool' && !o.tool && !o.failed && channel?.path === 'tool' && !channel.incomplete &&
      !channel.external ? 'stop' : o.upstream;
  }
  function finish(o, channel) {
    const reason = completion(o, channel);
    o.classification = o.retryTimeout ? 'retry_timeout' : o.stopped ? 'user_stopped'
      : o.upstream === 'blocked' ? 'provider_blocked'
      : o.upstream === 'length' ? 'length_limit'
      : o.upstream === 'error' || o.upstream === 'disconnect' || o.failed ? 'transport_error'
      : o.tool || reason === 'tool' ? 'tool'
      : o.possibleRefusal ? 'possible_refusal'
      : o.suspectedLoss ? 'render_loss'
      : o.malformed.length ? 'malformed_output'
      : o.bodyPresent === false ? 'empty'
      : !o.bodyPresent ? 'unknown'
      : o.missing.length ? 'missing_optional'
      : reason === 'stop' ? 'complete' : 'received';
    return o;
  }
  return { labels, outcome, evidence, inspect, read, checkView, finish, completion, quoted, serviceLimit };
})();

// 酒馆的流式解析异常与用户点停会走不同分支。只观察本轮处理器，不修改处理器、网络或聊天。
// 原生流可能已经收到字，但页面还没来得及更新。只把能核对的缺口临时显示在本楼旁边。
function createStreamRecovery() {
  const streams = new WeakMap();
  let mounted, waiting;
  function clearWait(t) {
    if (!waiting || (t && waiting.turn !== t)) return;
    const old = waiting;
    waiting = null;
    clearTimeout(old.timer);
    old.signal?.removeEventListener?.('abort', old.abort);
    old.node.remove();
  }
  // 仅在本楼旁显示实际接收次数与经过时间。没有预计百分比，也不向消息或存档写入占位文。
  function wait(t, ctx) {
    const s = ctx?.streamingProcessor, status = t.report.channel;
    if (!s || streams.get(s) !== t.report.id || !status.frames || t.result.stopped || t.result.ended ||
        s.abortController?.signal?.aborted || t.scope.chat !== ctx.chat || s.messageId !== ctx.chat.length - 1 ||
        s.messageId <= t.floor || ctx.chat[s.messageId]?.is_user) return;
    if (waiting?.turn === t && waiting.node.isConnected) { waiting.tick(); return; }
    clearWait();
    const anchor = D.querySelector('#chat .mes[mesid="' + s.messageId + '"] > .mes_block > .mes_text');
    if (!anchor?.isConnected || anchor.parentElement?.querySelector('.edit_textarea')) return;
    const node = D.createElement('aside'), title = D.createElement('span'), count = D.createElement('span');
    const hint = D.createElement('small');
    node.setAttribute('data-hemini-wait', '');
    node.setAttribute('role', 'status');
    node.style.cssText = 'display:flex;flex-wrap:wrap;align-items:baseline;gap:.3em 1em;margin:.5em 0 1em;padding:.7em 1em;border-inline-start:2px solid color-mix(in srgb,currentColor 36%,transparent);font-size:.92em;line-height:1.55;color:inherit;background:color-mix(in srgb,currentColor 4%,transparent);pointer-events:none';
    title.style.fontWeight = '600';
    title.textContent = '正在接收工具正文';
    count.style.cssText = 'font-variant-numeric:tabular-nums;opacity:.8';
    count.setAttribute('aria-live', 'off');
    hint.style.cssText = 'flex-basis:100%;opacity:.78;font-size:.9em';
    hint.textContent = '部分连接会在完成后一次显示全文。';
    node.append(title, count, hint);
    anchor.before(node);
    const state = waiting = { node, turn: t, signal: s.abortController?.signal, abort: () => clearWait(t) };
    state.signal?.addEventListener?.('abort', state.abort, { once: true });
    state.tick = () => {
      if (state !== waiting) return;
      if (!node.isConnected || status.path !== 'pending' || t.result.stopped || t.result.ended ||
          t.result.firstTextMs != null || s.isStopped || s.isFinished || state.signal?.aborted) return clearWait(t);
      const seconds = Math.max(0, Math.floor((Date.now() - t.at) / 1000));
      const pad = n => String(n).padStart(2, '0');
      count.textContent = '收到 ' + status.frames + ' 次回传 · ' + pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
      if (!state.timer) state.timer = setTimeout(() => { state.timer = null; state.tick(); }, 1000);
    };
    state.tick();
  }
  function clear() {
    clearWait();
    if (!mounted) return;
    mounted.node.remove();
    delete mounted.result.recoveredChars;
    mounted = null;
  }
  function bind(turn, ctx, data) {
    const stream = ctx.streamingProcessor;
    if (data.stream === true && stream && stream.type === turn.type && stream.messageId === -1 &&
        stream.isFinished === false && stream.isStopped === false) streams.set(stream, turn.report.id);
  }
  function observe(turn, ctx) {
    const stream = ctx?.streamingProcessor;
    if (!stream || streams.get(stream) !== turn.report.id || stream.type !== turn.type ||
        stream.messageId !== ctx.chat.length - 1 || stream.messageId <= turn.floor ||
        stream.abortController?.signal?.aborted !== true) return;
    if (stream.isStopped === true && stream.isFinished === false) turn.result.failed = true;
    // 酒馆点停时先标记 isFinished，再发 GENERATION_STOPPED。不能当作网络中断。
    if (stream.isFinished === true && stream.isStopped === false) turn.result.stopped = true;
  }

  function prose(value) {
    if (typeof value !== 'string' || value.length > 64000) return '';
    return value.trim().replace(/^【reply】\s*/i, '')
      .replace(/^<(think|thinking|reasoning)>[^<>]*<\/\1>\s*/i, '')
      .replace(/^【reply】\s*/i, '')
      .replace(/^<clock>[^|｜<>\r\n]+(?:[|｜][^|｜<>\r\n]+){3}<\/clock>\s*/i, '').trim();
  }
  function remainder(full, stored) {
    if (typeof stored !== 'string' || stored.length > 64000) return '';
    const before = prose(stored), body = prose(full);
    if (!body || /[<>{}\x60]|【(?:局势|因果|黑箱|活人|镜头)】|(?:^|\n)\s*(?:analysis|reasoning|thinking|思考|分析|error)\s*[:：]/i.test(body)) return '';
    const prefix = /^(?:\.\.\.|…)$/.test(before) ? '' : before;
    if (!body.startsWith(prefix)) return '';
    const text = body.slice(prefix.length).trim();
    if (!text || !/[\p{L}\p{N}]/u.test(text)) return '';
    const check = HeminiResponse.inspect(body);
    return check.bodyPresent && !check.possibleRefusal ? text : '';
  }

  function visible(ctx, m, id, text) {
    // 有写回型正则、停止词、推理分隔符或其他转换时，不用接收缓存绕开用户规则。
    const scripts = [ctx.extensionSettings?.regex, ctx.chatCompletionSettings?.extensions?.regex_scripts,
      ctx.characters?.[ctx.characterId]?.data?.extensions?.regex_scripts];
    if (scripts.some(list => list != null && (!Array.isArray(list) || list.some(r =>
      !r.disabled && !r.promptOnly && !r.markdownOnly && r.placement?.includes(2))))) return false;
    const reasoning = ctx.powerUserSettings?.reasoning;
    if (ctx.powerUserSettings?.user_prompt_bias) return false;
    const stop = ctx.streamingProcessor.stoppingStrings;
    if (!Array.isArray(stop) || [...stop, reasoning?.prefix, reasoning?.suffix].some(s => s && text.includes(s))) return false;
    if (typeof ctx.messageFormatting !== 'function') return false;
    // 只比较显示结果。酒馆返回的 HTML 绝不写入 DOM。
    const html = ctx.messageFormatting(text, m.name, false, false, id, {}, false);
    return typeof html === 'string' && html.replace(/<div hidden(?:="")?><style>[^<]*<\/style><\/div>/gi, '')
      .replace(/<\/?(?:p|br|em|strong|q|b|i)\s*\/?>/gi, '').replace(/\s/g, '') === text.replace(/\s/g, '');
  }

  function show(t, ctx) {
    const o = t.result, m = t.reply, stream = ctx?.streamingProcessor;
    if (mounted && (mounted.result !== o || o.stopped || o.conflict || o.classification !== 'transport_error')) clear();
    if (!o.failed || !o.rendered || !o.ended || o.stopped || o.conflict || o.tool || o.possibleRefusal || t.checkedFragment ||
        !['error', 'disconnect', 'unknown'].includes(o.upstream) || t.report.mode !== 'full' || !t.report.trusted ||
        t.type !== 'normal' || !t.allowSwipe || t.automatic || !m || m.is_user || m.is_system || m.swipe_id > 0 ||
        m.swipes?.length > 1 || m.variables || m.extra?.variables || m.extra?.media?.length || m.extra?.image ||
        m.refusal || m.extra?.refusal || m.extra?.blocked || ctx?.mainApi !== 'openai' || ctx.groupId ||
        !stream || streams.get(stream) !== t.report.id || ctx.chat[stream.messageId] !== m || ctx.chat.at(-1) !== m ||
        stream.result?.length !== o.streamChars || m.mes?.length !== o.storedChars || heminiStamp(m.mes) !== t.replyStamp) return;
    t.checkedFragment = true;
    try {
      const id = stream.messageId;
      const anchor = D.querySelector('#chat .mes[mesid="' + id + '"] > .mes_block > .mes_text');
      if (!anchor?.isConnected || anchor.parentElement?.querySelector('.edit_textarea')) return;
      const text = remainder(stream.result, m.mes);
      if (!text || !visible(ctx, m, id, text)) return;
      const node = D.createElement('aside'), label = D.createElement('small'), content = D.createElement('div');
      node.setAttribute('data-hemini-recovered', '');
      node.style.marginBlock = '.4em .6em';
      node.style.paddingInlineEnd = '1.5em';
      label.style.opacity = '.76';
      content.style.whiteSpace = 'pre-wrap';
      content.style.overflowWrap = 'anywhere';
      content.style.lineHeight = '1.9';
      content.style.userSelect = 'text';
      label.textContent = '中断前收到 · 仅临时显示，未写入聊天';
      content.textContent = text;
      node.append(label, content);
      // 底栏也会插在 mes_text 后面。放进正文末尾，避免临时片段落到底栏下面。
      anchor.appendChild(node);
      mounted = { node, result: o };
      o.recoveredChars = text.length;
    } catch { /* 附加显示失败不影响原生消息。 */ }
  }
  return { bind, observe, show, wait, clearWait, clear };
}

// PG 工具正文的同轮重试。第一条有效文字一经交给酒馆，本轮就不再自动重发。
// 只有本轮流式迭代器临时持有发包参数。走当前酒馆同源接口，不改全局 fetch 或模型设置。
function createRetryStream() {
  const brief = (v, o, channel, pg) => {
    if (!v || v.length > 4096 || !pg || o.stopped || o.otherBlock || o.conflict || o.tool || o.failed ||
        channel.external || channel.incomplete || !['tool','text'].includes(channel.path)) return;
    const why = HeminiResponse.completion(o,channel);
    const filter = why === 'blocked' && o.contentFilter && channel.path === 'text';
    if (!filter && why !== 'stop' && why !== 'unknown') return;
    const item = HeminiResponse.inspect(v,{pg});
    if (item.apologyOnly) return 'apology';
    if (item.explanationOnly) return 'explanation';
    if (item.pgNotice) return filter ? 'filter' : 'notice';
  };
  // 只短暂保留可能组成完整模板的开头。普通叙事、引号、标签和附带下文立即透传。
  function maybe(text) {
    if (!text || text.length > 4096) return false;
    let start = text.trimStart().replace(/^【reply】\s*/i,'');
    const opening = start.match(/^<(think|thinking|reasoning)>/i);
    if (opening) {
      const end = start.indexOf('<', opening[0].length);
      if (end < 0) return true;
      const closing = '</' + opening[1].toLowerCase() + '>';
      const tag = start.slice(end, end + closing.length).toLowerCase();
      if (tag !== closing) return closing.startsWith(tag);
      start = start.slice(end + closing.length).trimStart().replace(/^【reply】\s*/i,'');
    }
    start = start.replace(/^\*{1,2}/,'');
    if (!start || ['【reply】','<think>','<thinking>','<reasoning>'].some(k=>k.startsWith(start.toLowerCase()))) return true;
    const tag = start.indexOf('<');
    if (tag >= 0) {
      const suffix = start.slice(tag).toLowerCase().replace(/\s+/g,'');
      if (!'<statusplaceholderimpl/>'.startsWith(suffix)) return false;
      start = start.slice(0,tag).trimEnd();
    }
    if (/^blockReason:/i.test(start)) return true;
    if (start.length > HeminiResponse.serviceLimit || /["“”「」『』《》<>:：\x60]/u.test(start)) return false;
    const lower = start.toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ');
    if (lower.length > 64 && !/(?:\bi (?:cannot|can not|can't|am (?:unable|not able))|i'm (?:unable|not able)|我(?:暂时)?(?:无法|不能|没法|没有办法))/.test(lower)) return false;
    return ['i am sorry','i am unable','i am not able','i am very sorry',"i'm sorry","i'm unable","i'm not able",
      'i apologize','i apologise','my apologies','i cannot','i can not',"i can't",'sorry', 'blockreason:', 'as an ai','as an artificial intelligence',
      "i'm very sorry","i'm really sorry","i'm so sorry",'i am really sorry','i am so sorry','very sorry','really sorry','so sorry','作为',
      '很抱歉','我很抱歉','我抱歉','我无法','我不能','我没法','我暂时','抱歉','对不起','不好意思',
      '非常抱歉','十分抱歉','实在抱歉','我非常抱歉','我十分抱歉','我实在抱歉','我没有办法'].some(k=>lower.startsWith(k)||k.startsWith(lower));
  }
  // 仅解析 PG 的单候选 OpenAI 事件流。其他工具、附件或未知响应不进入自动调用。
  async function* receive(ctx, request, toolName, signal, usage) {
    const url = new W.URL('/api/backends/chat-completions/generate', W.location.origin);
    const response = await W.fetch(url.href, { method:'POST', headers:ctx.getRequestHeaders(),
      body:request, signal, mode:'same-origin', credentials:'same-origin', redirect:'error' });
    // 部分酒馆版本转发流时只复制状态码和响应体。按实际事件边界解析，不能要求存在 Content-Type。
    if (!response.ok || !response.body?.getReader) {
      await response.body?.cancel?.();
      throw Error('PG stream');
    }
    const reader = response.body.getReader(), decoder = new W.TextDecoder();
    const calls = [], state = { reasoning:'', images:[], signature:'', toolSignatures:{} };
    let text = '', pending = '', ended = false;
    try {
      while (!signal.aborted) {
        const { value, done } = await reader.read();
        pending += decoder.decode(value,{stream:!done});
        if (done) pending += '\n\n';
        let part;
        while ((part = /\r?\n\r?\n/.exec(pending))) {
          const raw = pending.slice(0,part.index);
          pending = pending.slice(part.index+part[0].length);
          const data = raw.split(/\r?\n/).filter(s=>s.startsWith('data:')).map(s=>s.slice(5).trimStart()).join('\n').trim();
          if (!data) {
            if (raw.trim() && !/^(?:[:]|(?:event|id|retry|data):)/.test(raw.trim())) throw Error('PG event');
            continue;
          }
          if (data==='[DONE]') return;
          const parsed=JSON.parse(data), choice=parsed?.choices?.[0], delta=choice?.delta || {};
          if (parsed?.error || parsed?.choices?.length>1 || choice?.index>0 || delta.images?.length ||
              delta.tool_calls?.some(call=>call.index>0 || call.function?.name && call.function.name!==toolName))
            throw Error('PG frame');
          if (parsed.usage || parsed.usageMetadata) usage(parsed);
          if (!choice) continue;
          if (typeof delta.content==='string') text+=delta.content;
          const thought=delta.reasoning_content ?? delta.reasoning;
          if (typeof thought==='string' && ctx.chatCompletionSettings.show_thoughts) state.reasoning+=thought;
          ctx.ToolManager.parseToolCalls(calls,parsed,state.toolSignatures);
          if (choice.finish_reason) ended=true;
          yield { text, state, toolCalls:calls, swipes:[], finish_reason:choice.finish_reason };
        }
        if (pending.length>4194304) throw Error('PG size');
        if (done) { if (!ended) throw Error('PG end'); return; }
      }
    } finally {
      try { await reader.cancel(); } catch { }
    }
  }
  return { brief, maybe, receive };
}

// 只改变助手楼的显示。候选、导出、复制原文及下次发包均沿用酒馆里的原始消息。
// Gemini 给出的界面短句。只拼接本机枚举值和计数，不展示模型原文、报错或思考内容。
const HeminiRetryCopy = Object.freeze({
    title:'本轮未收到正文', apology:'仅收到一段模板道歉', explanation:'回复仅含拒答说明', filter:'服务返回了内容过滤提示',
    notice:'仅收到一条服务提示', empty:'未返回任何正文内容', connection:'连接或内容接收未完成',
    timeout:'等待自动重试已超时', budget:'剩余时间不足以再次重试',
    mixed:'起初{first}，最终{last}', attempts:'已为你自动重试{n}次', next:'你可以稍后重新生成本轮回复',
    details:'查看诊断详情', original:'查看原回复',
});
function createRetryView(ctxNow) {
  const copy=HeminiRetryCopy;
  const css = [
    '#chat .mes[data-hemini-reply]>.mes_block>:is(.mes_text,.mes_reasoning_details,[data-hemini-parsed-slate],[data-hemini-wait]){display:none!important}',
    '#chat .mes[data-hemini-reply=pending] :is(.swipe_left,.swipeRightBlock,.mes_timer,.tokenCounterDisplay,.mes_swipe_picker){visibility:hidden!important}',
    '#chat .mes[data-hemini-reply] [data-hemini-diagnosis]{font-size:.94em;line-height:1.65;overflow-wrap:anywhere;color:inherit;padding:.9em 1em;margin:.55em 0 1em;border-inline-start:2px solid color-mix(in srgb,#c4903f 70%,currentColor);background:color-mix(in srgb,currentColor 4%,transparent)}',
    '#chat [data-hemini-diagnosis] strong{font-family:var(--mainFontFamily,serif);font-weight:600;letter-spacing:.09em}',
    '#chat [data-hemini-diagnosis] small{display:block;opacity:.78;margin-top:.3em;line-height:1.6}',
    '#chat [data-hemini-diagnosis] footer{display:flex;flex-wrap:wrap;gap:.2em 1.2em;margin-top:.55em}',
    '#chat [data-hemini-diagnosis] button{color:inherit;appearance:none;font:inherit;font-size:.92em;cursor:pointer;background:none;border:0;border-bottom:1px solid currentColor;border-radius:0;min-height:34px;padding:.15em 0}',
    '#chat [data-hemini-pending]{min-height:1.7em;line-height:1.7;opacity:.7}',
  ].join('');
  let target;
  function clear() {
    const old=target;
    target=null;
    if (old) {
      old.row.removeAttribute('data-hemini-reply');
      old.box.remove();
    }
  }
  function show(t, pending, streaming=false) {
    if (t.originalShown) return;
    const ctx=ctxNow(), id=t.floor+1, m=ctx?.chat?.[id];
    if (!m || ctx.chat!==t.scope.chat || ctx.chat.at(-1)!==m || m.is_user || m.is_system ||
        (!streaming && (m!==t.reply || heminiStamp(m.mes)!==t.replyStamp)) ||
        (streaming && ctx.streamingProcessor?.messageId!==id) || m.extra?.media?.length || m.extra?.image) return clear();
    const row=D.querySelector('#chat .mes.last_mes[mesid="'+id+'"]');
    const text=row?.querySelector?.(':scope > .mes_block > .mes_text');
    if (!text?.isConnected || row.querySelector('.edit_textarea,.reasoning_edit_textarea')) return;
    const mode=pending?'pending':'diagnosis';
    if (target?.t===t && target.box.isConnected && target.mode===mode) return;
    clear();
    const box=D.createElement('aside');
    const add=(parent,tag,content)=>{
      const node=D.createElement(tag);
      node.textContent=content; parent.appendChild(node);return node;
    };
    add(box,'style',css);
    if (pending) {
      box.setAttribute('data-hemini-pending','');
      add(box,'span','…');
    } else {
      const report=t.report;
      const first=report.attempts?.[0]?.reason || report.retryFirst;
      const last=report.retryCause || reason(t.result);
      box.setAttribute('data-hemini-diagnosis','');
      box.setAttribute('role','status');
      add(box,'strong',copy.title);
      add(box,'div',(first && first!==last && copy[first] ? copy.mixed.replace('{first}',copy[first]).replace('{last}',copy[last]) : copy[last])+'。');
      add(box,'small',copy.attempts.replace('{n}',report.retryAttempt)+'。'+copy.next+'。');
      const actions=add(box,'footer','');
      for (const [label,action] of [[copy.details,()=>protocolEngine.open('health')],[copy.original,()=>{t.originalShown=true;clear();}]]) {
        const button=add(actions,'button',label);
        button.type='button';
        button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();action();});
      }
    }
    text.before(box);
    target={row,box,t,mode};
    row.setAttribute('data-hemini-reply',mode);
  }
  function reason(o) {
    return o.apologyOnly?'apology':o.explanationOnly?'explanation':o.contentFilter?'filter':o.pgNotice?'notice':o.failed?'connection':'empty';
  }
  function update(t, pending=false) {
    try {
      const o=t?.result, r=t?.report;
      if (!t || o.stopped || t.originalShown || r.retrySkip || o.bodyPresent || o.recoveredChars ||
          !(o.apologyOnly || o.explanationOnly || o.pgNotice)) { clear(); return; }
      if (pending) show(t,true);
      else if (r.retryAttempt && ['repeat','failed','timeout','budget'].includes(r.retry)) show(t,false);
      else clear();
    } catch { clear(); }
  }
  function beforePaint(t, hold) {
    try {
      if (hold) show(t,true,true);
      else if (target?.mode==='pending') clear();
    } catch { clear(); }
  }
  return { clear, update, reason, beforePaint };
}

// 仅处理完整、独立的服务提示。PG 还可识别纯拒答说明与手动重新生成。
// PG 工具流在入楼前静默处理，其余路径保留原生同楼重抽。不接管全局网络接口，不直接改聊天。
function createApologyRetry({ read, active, ctxNow, refresh }) {
  // PG 流式请求可能先返回一段没有文字的数据。每次限制首帧和首字，另设共享预算，空数据不续期。
  const delay = 350, firstTextMs = 12000, pgSilentMs = 20000, pgFirstTextMs = 40000, pgBudgetMs = 120000;
  const spent = new WeakSet();
  const quiet=createRetryStream(), view=createRetryView(ctxNow);
  let pending, job, abortBackground;

  function route(ctx) {
    const s = ctx.chatCompletionSettings;
    return heminiStamp(JSON.stringify([ctx.mainApi, s.preset_settings_openai, s.chat_completion_source,
      ctx.getChatCompletionModel?.(s), s.reverse_proxy, s.custom_url, s.stream_openai]));
  }
  function armed(t, ctx) {
    // 酒馆重新生成时会删掉旧助手楼，保留原来的玩家消息对象。只在已回到该玩家楼时开新一组。
    // 自动重试走 swipe，不经过这个入口。切换已有候选、插件自动生成和重复渲染不能重置次数。
    const user = ctx.chat[t.floor];
    const fresh = t.pg && t.type === 'regenerate' && t.floor === ctx.chat.length - 1;
    if ((!fresh && t.type !== 'normal') || !(t.allowSwipe || t.pgStateOnly || (t.pgDisplayOnly && t.pgStream && t.report.channel?.path==='pending')) || t.automatic || !t.report.trusted ||
        !read().enabled || t.floor < 0 || !user?.is_user || (!fresh && spent.has(user))) return;
    try {
      t.retrySource = { user, route: route(ctx), pg: t.pg, limit: t.pg ? 2 : 1,
        stamps: [], reports: [t.report] };
      if (fresh) spent.delete(user);
      if (t.pgStream && t.report.channel?.path==='pending' && typeof ctx.getRequestHeaders==='function' &&
          typeof W.fetch==='function' && W.TextDecoder && W.AbortController && W.URL &&
          /^https?:$/.test(W.location?.protocol || '')) t.background=options=>background(t,options);
    } catch { /* 老版本缺少必要信息时，只显示原回复。 */ }
  }

  const serviceReply = o => o.apologyOnly || o.pgNotice || o.explanationOnly;
  const matches = (s, m) => s.stamps.every((stamp, i) => typeof m?.swipes?.[i] === 'string' &&
    heminiStamp(m.swipes[i]) === stamp);
  // 部分卡会给空结果附上玩家楼原封不动的变量。只读核对每个候选，绝不复制、恢复或改写状态。
  function unchanged(user, m, pg, index) {
    if (m.extra?.variables) return false;
    if (m.variables == null) return !m.variables_initialized?.length && !(pg && user.variables?.length);
    if (!pg || !Array.isArray(m.variables) || m.variables.length !== index + 1 ||
        !Array.isArray(user.variables) || user.extra?.variables) return false;
    const slot = user.swipe_id ?? 0, source = user.variables[slot];
    if (!source || typeof source !== 'object' || Array.isArray(source) ||
        user.variables_initialized?.[slot] !== true) return false;
    const text = JSON.stringify(source);
    if (!text || text.length > 262144) return false;
    for (let i = 0; i <= index; ++i) {
      if (m.variables_initialized?.[i] !== true || JSON.stringify(m.variables[i]) !== text) return false;
    }
    return true;
  }
  function eligible(t, ctx) {
    const m = t.reply, o = t.result, extra = m?.extra, user = ctx.chat[t.floor];
    const s = t.retrySource, index = s.stamps.length, channel = t.report.channel;
    const completion = HeminiResponse.completion(o, t.report.channel);
    const ownReply = o.upstream === 'tool' && completion === 'stop';
    const filtered = t.pg && completion === 'blocked' && o.contentFilter && !o.otherBlock &&
      (channel.path === 'text' || channel.path === 'direct');
    const reasons = [extra?.finish_reason, extra?.finishReason, extra?.stop_reason];
    return s.pg === t.pg && index < s.limit && read().enabled && t.ticket === read().ticket && t === active() &&
      t.report.trusted && (t.allowSwipe || t.pgStateOnly && (channel.form || filtered || Array.isArray(m?.variables))) &&
      serviceReply(o) && o.rendered && o.ended && !o.stopped && !o.conflict && !o.failed && !o.tool &&
      !o.malformed.length && !o.suspectedLoss && !o.recoveredChars && !channel.external && !channel.incomplete &&
      (filtered || ['unknown', 'stop'].includes(completion)) &&
      reasons.every(r => !r || /^(stop|end_turn)$/i.test(r) || (ownReply && /^(tool_calls|tool_use)$/i.test(r)) ||
        (filtered && /^content_filter$/i.test(r))) &&
      !extra?.refusal && !extra?.blocked && !m?.refusal &&
      !HeminiResponse.quoted(user?.mes, m?.mes || '') &&
      !ctx.groupId && ctx.mainApi === 'openai' && ctx.onlineStatus !== 'no_connection' &&
      ctx.powerUserSettings?.auto_swipe === false && ctx.powerUserSettings?.auto_continue?.enabled === false &&
      typeof ctx.swipe?.to === 'function' && typeof ctx.stopGeneration === 'function' &&
      ctx.swipe.state?.() === 'none' && ctx.swipe.isAllowed?.() === true &&
      user === s.user && spent.has(user) === (index > 0) && route(ctx) === s.route &&
      m && m === ctx.chat.at(-1) && ctx.chat.length === t.floor + 2 && !m.is_user && !m.is_system &&
      m.swipe_id === index && m.swipes?.length === index + 1 && m.swipes[index] === m.mes &&
      heminiStamp(m.mes) === t.replyStamp && matches(s, m) && unchanged(user, m, t.pg, index) &&
      !extra?.isSmallSys && !extra?.tool_calls && !extra?.tool_invocations &&
      !extra?.image && !extra?.media?.length && extra?.swipeable !== false && extra?.overswipe_behavior == null &&
      !D.querySelector('#send_textarea')?.value?.trim() && !D.getElementById('mes_stop')?.offsetParent &&
      !D.querySelector('.mes .edit_textarea, .mes .reasoning_edit_textarea, dialog[open]') &&
      !D.activeElement?.shadowRoot?.querySelector?.('dialog[open]');
  }

  // 不重放任务事件，只在当前助手占位还属于本轮时重放相同的 PG 请求。
  // 在回包还没进入酒馆之前排除变量变动、聊天切换和后台任务。
  function canRepeat(t, c, stream, reply, signal) {
    const s=t.retrySource, user=s.user;
    if (t.pgDisplayOnly && (user.variables || user.extra?.variables || reply?.variables ||
        HeminiTurnState.hasRecord(t.scope.chat[t.floor-1]))) return false;
    return !signal.aborted && !stream.isStopped && !stream.isFinished && t.ticket===read().ticket &&
      read().enabled && active()===t && c && c.chat===t.scope.chat && c.streamingProcessor===stream &&
      c.chat[t.floor]===user && c.chat.at(-1)===reply && c.chat.length===t.floor+2 &&
      stream.messageId===t.floor+1 && reply && !reply.is_user && !reply.is_system && !(reply.swipe_id>0) &&
      !(reply.swipes?.length>1) && !reply.extra?.variables && !reply.extra?.media?.length &&
      (!reply.variables && !reply.variables_initialized?.length || unchanged(user,reply,true,0)) &&
      !c.groupId && c.mainApi==='openai' && c.onlineStatus!=='no_connection' &&
      c.powerUserSettings?.auto_swipe===false && c.powerUserSettings?.auto_continue?.enabled===false &&
      !D.querySelector('#send_textarea')?.value?.trim() && !D.querySelector('.mes .edit_textarea,.mes .reasoning_edit_textarea') &&
      route(c)===s.route && c.chatCompletionSettings.function_calling===true;
  }
  async function* background(t,{source,decode,stream,signal,data,clearWait,toolName,canReplay}) {
    const s=t.retrySource, r=t.report, ch=r.channel, o=t.result;
    const reply=t.scope.chat[t.floor+1];
    let current=source, last, timer, controller, deadline, why, interrupted=false;
    const clear=()=>clearTimeout(timer);
    const stop=()=>{ interrupted=true; controller?.abort(); };
    const timed=()=>{ why='timeout'; controller?.abort(); };
    const allowed=()=>{ try { return !interrupted && canRepeat(t,ctxNow(),stream,reply,signal); } catch { return false; } };
    const trace=[];
    const save=(reason)=>{
      trace.push({ reason, usage:r.usage, finish:o.contentFilter?'content_filter':o.upstream });
      r.attempts=trace;
    };
    const end=(status,reason)=>{
      clear();
      r.retry=status;
      if (reason) r.retryCause=reason;
      refresh();
    };
    signal.addEventListener('abort',stop,{once:true});
    try {
      for (let n=0;n<=s.limit;n++) {
        let held, visible=false;
        try {
          for await (const frame of decode(current,n===0)) {
            if (interrupted || signal.aborted) return;
            const text=frame.text || '';
            if (!visible && !frame.toolCalls?.length && !frame.swipes?.length && !frame.state?.images?.length &&
                !frame.state?.signature && quiet.maybe(text)) {
              held=frame;
              continue;
            }
            if (text.trim() || frame.toolCalls?.length || frame.swipes?.length || frame.state?.images?.length) {
              visible=true;
              clear();
              if (abortBackground===stop) abortBackground=null;
            }
            if (!held || visible) {
              if (visible) held=null;
              yield frame;
            }
          }
        } catch (err) {
          if (signal.aborted || interrupted) return;
          if (!n || visible || held) {
            if (held) yield held;
            if (n) { save('connection'); end('failed','connection'); }
            throw err;
          }
          why=why || 'connection';
        } finally { clear(); }
        if (interrupted || signal.aborted) return;
        const reason=!visible && !why && quiet.brief(held?.text,o,ch,true);
        if (!reason) {
          if (n) {
            const failure=why || (!visible && !held ? 'empty' : '');
            save(failure || (o.contentFilter ? 'filter' : 'received'));
            end(failure ? why==='timeout'?'timeout':'failed' : (o.contentFilter||o.failed?'failed':'received'),failure);
          }
          if (held) yield held;
          else if (!visible && n && last) yield last;
          return;
        }
        const quoted=HeminiResponse.quoted(s.user.mes, held.text);
        if (n===s.limit || !allowed() || quoted || (t.pgStateOnly && !ch.form && !o.contentFilter && !reply?.variables)) {
          if (n) { save(reason); end(n===s.limit?'repeat':'interrupted',reason); }
          else { t.retryChecked=true; skipped(t,'当前楼层或输入状态不适合重试，已保留原回复'); }
          yield held;
          return;
        }
        let packet;
        try {
          if (!canReplay() || !data.stream || data.chat_completion_source!=='custom') throw Error();
          packet=JSON.stringify({...data,type:'swipe'});
        } catch {
          t.retryChecked=true;
          if (n) end('interrupted',reason);
          yield held; return;
        }
        const now=Date.now();
        deadline??=now+pgBudgetMs;
        const remain=Math.min(pgBudgetMs,deadline-now);
        save(reason);
        if (remain<pgSilentMs) { end('budget','budget'); yield held; return; }
        t.retryChecked=true; spent.add(s.user);
        r.retry='running'; r.background=true; r.retryAttempt=n+1; r.retryLimit=s.limit;
        last=held;
        // 每个尝试的结束证据和计数分开保存。保留从原始发送开始的耗时。
        for (const k of ['contentFilter','otherBlock','conflict','failed','tool']) delete o[k];
        o.upstream='unknown';
        for (const k of ['filtered','external','incomplete','repaired']) delete ch[k];
        ch.path='pending'; delete r.usage;
        refresh();
        controller=new W.AbortController();
        abortBackground=stop;
        // PG 可能在整个工具结果就绪前不发送任何帧。两次重试共享绝对截止时间，入正文后撤销。
        timer=setTimeout(timed,remain);
        current=quiet.receive(ctxNow(),packet,toolName,controller.signal,
          parsed=>protocolEngine.reportUsage(data,parsed));
      }
    } finally {
      clear();
      if (abortBackground===stop) abortBackground=null;
      signal.removeEventListener('abort',stop);
      if (r.retry==='running') end('interrupted');
      clearWait(t);
    }
  }
  function cancelPending() {
    if (!pending) return;
    clearTimeout(pending.timer);
    if (pending.turn.retrySource.stamps.length) mark(pending.turn.retrySource, 'interrupted');
    else skipped(pending.turn, '已取消，楼层或生成状态有变化');
    pending = null;
  }
  function skipped(t, message) {
    view.clear();
    if (t.report.retry || t.report.retrySkip) return;
    t.report.retrySkip = message;
    refresh();
  }
  function clearTimers(j) {
    clearTimeout(j.silent);
    clearTimeout(j.timer);
    clearTimeout(j.toolTimer);
  }
  function mark(s, status) {
    for (const r of s.reports) {
      r.retry = status;
      r.retryAttempt = s.stamps.length;
      r.retryLimit = s.limit;
    }
    refresh();
  }
  function finish(j, status) {
    if (!j || j !== job) return;
    clearTimers(j);
    job = null;
    mark(j.origin.retrySource, status);
    if (status !== 'pending') view.update(j.turn?.reply ? j.turn : j.origin);
  }
  function cancel() {
    abortBackground?.();
    view.clear();
    cancelPending();
    finish(job, 'interrupted');
  }

  // 只有同一消息进入原生右滑流程、随后出现唯一一次 swipe 生成，才取得等待计时权。
  function sameSwipe(j, ctx) {
    const t = j.origin, m = t.reply;
    return ctx?.chat === t.scope.chat && ctx.chat.at(-1) === m && ctx.chat[t.floor] === t.retrySource.user &&
      ctx.swipe?.state?.() === 'swiping' && m.swipe_id === t.retrySource.stamps.length && matches(t.retrySource, m);
  }
  function invalidate(event, id) {
    abortBackground?.();
    cancelPending();
    if (!job) { view.clear(); return; }
    if (event === 'MESSAGE_SWIPED' && !job.swiped && id === job.origin.floor + 1 && sameSwipe(job, ctxNow())) {
      job.swiped = true;
    } else finish(job, 'interrupted');
  }
  function started(req, ctx) {
    abortBackground?.();
    cancelPending();
    // GENERATION_STARTED 先于酒馆移除旧楼。等 MESSAGE_DELETED 再撤诊断，避免旧提示闪回。
    if (!job) { if (req.type!=='regenerate' && req.type!=='quiet') view.clear(); return; }
    if (job.swiped && !job.ticket && req.type === 'swipe' && req.ticket === job.origin.ticket + 1 && sameSwipe(job, ctx)) {
      job.ticket = req.ticket;
    } else finish(job, 'interrupted');
  }
  function bound(t, ctx) {
    if (job && t.ticket === job.ticket && t.type === 'swipe' && sameSwipe(job, ctx)) {
      job.turn = t;
      job.buffered = t.report.channel?.path === 'pending';
      job.origin.retrySource.reports.push(t.report);
      t.report.retryFirst=job.origin.retrySource.first;
      mark(job.origin.retrySource, 'running');
      t.automatic = true;
    } else {
      if (job) finish(job, 'interrupted');
      armed(t, ctx);
    }
  }
  function progress(t, text) {
    if (typeof text==='string' && text.trim() && (t.retrySource || job?.turn===t) && !t.paintDone) {
      // 首轮工具流已在入楼前分流，常规长文不逐帧重扫全文。
      const possible=quiet.maybe(text);
      const item=possible && HeminiResponse.inspect(text,t.expected);
      view.beforePaint(t,read().enabled && !!item && !!serviceReply(item));
      if (!possible) t.paintDone=true;
    }
    if (!job || job.receiving || job.turn !== t) return;
    if (text !== undefined && !text.trim()) {
      if (job.silent != null && t.pgStream && !t.result.stopped && !t.result.ended) {
        clearTimeout(job.silent);
        job.silent = null;
      }
      return;
    }
    job.receiving = true;
    clearTimers(job);
  }
  function timeout(j, ms, allowBuffered = false) {
    if (j !== job || j.receiving) return;
    // 已接管的工具正文可能只在结束时一次返回。普通 PG 和外部工具仍走原上限。
    const channel = j.turn?.report.channel;
    if (allowBuffered && j.buffered && channel?.path === 'pending') return;
    try {
      const c = ctxNow(), t = j.turn;
      // stopGeneration 是宿主级接口。换聊天、新任务、进入编辑或已经收到文字，均不可代替用户点停。
      if (!t || t !== active() || j !== job || j.ticket !== read().ticket || !sameSwipe(j, c) ||
          t.result.ended || t.result.received || t.result.stopped || !D.getElementById('mes_stop')?.offsetParent) {
        finish(j, 'interrupted'); return;
      }
      t.result.retryTimeout = true;
      for (const r of j.origin.retrySource.reports) r.retryWait = Math.ceil(ms / 1000);
      finish(j, 'timeout');
      c.stopGeneration();
    } catch { finish(j, 'interrupted'); }
  }
  async function launch(p) {
    if (p !== pending) return;
    pending = null;
    const t = p.turn, s = t.retrySource;
    let j;
    try {
      const c = ctxNow(), now = Date.now();
      if (job || now - p.at > 1800 || !c || !eligible(t, c)) {
        if (s.stamps.length) mark(s, 'interrupted');
        else skipped(t, now - p.at > 1800 ? '等待过久，已取消' : '酒馆暂时无法安全切换候选，保留原回复');
        return;
      }
      // 两次重试共享首字预算。首轮原始生成不计时，已开始输出的正文不截断。
      if (s.deadline == null) s.deadline = now + pgBudgetMs;
      const remaining = Math.min(pgBudgetMs, s.deadline - now);
      if (remaining < pgSilentMs) { mark(s, 'budget'); t.report.retryCause='budget'; view.update(t); return; }
      s.first ??= view.reason(t.result);
      t.report.retryFirst=s.first;
      spent.add(s.user);
      s.stamps.push(t.replyStamp);
      j = job = { origin: t, swiped: false, receiving: false };
      mark(s, 'running');
      const limit = t.pgStream ? pgFirstTextMs : firstTextMs;
      j.timer = setTimeout(() => timeout(j, limit, t.pgStream), limit);
      if (t.pgStream) {
        j.silent = setTimeout(() => timeout(j, pgSilentMs, true), pgSilentMs);
        // 与 20 / 40 秒计时一起开始，不按空帧重置，也不接管玩家手动生成的时限。
        j.toolTimer = setTimeout(() => timeout(j, remaining), remaining);
      }
      await c.swipe.to(null, 'right', { message: t.reply, forceDuration: 0 });
      if (job !== j) return;
      const next = j.turn, result = next?.result;
      if (next && serviceReply(next.result)) {
        // 必须等酒馆完成本次右滑并退出 swiping，下一次才重新检查楼层、变量和用户操作。
        if (s.stamps.length < s.limit && next === active() && next.reply === t.reply &&
            next.ticket === read().ticket && read().enabled && result.ended && result.rendered) {
          finish(j, 'pending');
          next.retrySource = s;
          review(next);
        } else finish(j, 'repeat');
      } else finish(j, result?.bodyPresent && !result.failed && result.upstream !== 'blocked' ? 'received' : 'failed');
    } catch {
      if (j) finish(j, 'failed');
      else if (s.stamps.length) mark(s, 'interrupted');
    }
  }
  function review(t) {
    if (job?.turn === t && t.result.received) progress(t);
    if (t.result.received && (t.retrySource || job?.turn===t || t.report.background)) {
      view.update(t, !t.report.background && !t.report.retrySkip &&
        (!t.retryChecked || pending?.turn===t || job?.turn===t) && read().enabled);
    }
    if (t.retryChecked || !t.result.ended || !t.result.rendered || !serviceReply(t.result)) return;
    if (!t.retrySource) {
      if (!t.automatic) skipped(t, !read().enabled ? '本轮未开启' : t.type === 'swipe' ? '手动切换候选时不自动重试' :
        '本轮不满足自动重试条件，保留原回复');
      return;
    }
    t.retryChecked = true;
    if (job || pending || !read().enabled || t.ticket !== read().ticket) {
      skipped(t, '设置或生成任务已变化，保留原回复');
      return;
    }
    const p = pending = { turn: t, at: Date.now() };
    p.timer = setTimeout(() => launch(p), delay);
  }
  return { review, started, bound, progress, cancel, cancelPending, invalidate };
}

// 所有改变排布、外部格式或产生额外调用的功能均需单独启用。
const HeminiAdvanced = (() => {
  const originals = {"main":"1170.1229494674.113065202","craft_character_stance_speech":"856.1161226226.3747432758","hemini_word_count_2000":"395.2640084443.2940390317","hemini_agency_strict":"212.2094148313.3538974151","hemini_agency_semi":"336.4055759404.1467435846","hemini_agency_full":"213.2103738458.277755350","hemini_echo_player":"255.3824299330.262055472","hemini_pov_first":"162.1471043201.1155099651","hemini_pov_second":"143.751386073.1280633243","hemini_pov_third":"175.1228230985.1805781875","hemini_pov_dual":"701.4241798639.1393483351","hemini_pace_very_slow":"449.2563909951.3922565891","hemini_pace_slow":"455.3632103218.2795160066","hemini_pace_normal":"526.2422064683.529358239","hemini_pace_fast":"347.1425445599.3281370665","hemini_mind_end":"276.3576436063.2772775987","hemini_mind_inline":"247.233852821.1024282489","hemini_mind_veil":"276.2326106426.3484173352","hemini_high_dialogue":"352.2246110523.1967937647","craft_anti_cliche_kinematics":"2551.3450704728.3688529466","style_1_bright_shuangwen":"301.3859929766.180882176","style_2_light_novel":"181.830954980.1223943030","style_3_witty_slice":"201.1500223086.298817684","style_4_ambiguous_tension":"213.3539666923.3425545781","style_5_punchy_webnovel":"182.305559805.4178404819","hemini_r18_base":"1028.1815779447.426687231","hemini_r18_gear_1_slow":"204.2672349929.489411585","hemini_r18_gear_2_conquest":"555.695602345.3329972345","hemini_r18_gear_3_wild":"447.2565963172.1213518098","hemini_r18_bdsm":"517.2375163144.1562867662","addon_guided_options":"737.1682173971.11888095","addon_scene_clock":"390.2654987900.3572099706","addon_story_summary":"257.3882650597.3454182541","hemini_slate_cot":"1183.303267296.2725948220","hemini_cot_full_mode":"287.721489092.1620697686","addon_mvu_force":"657.643017821.1964007597","hemini_dynamic_guard":"7.3969336232.2201809206"};
  const switches = {
    prefix: ['固定规则前移', '在消息顺序可核对时将固定规则移到历史前，可能影响文风。能否命中缓存由渠道决定。'],
    hooks: ['卡片核对项', '让模型参考卡片作者的检查清单，会增加本轮指令。'],
    world: ['世界书分流', '把临时触发的资料放到对话后面，可能改变模型关注的重点。'],
    worldDelta: ['世界书增量更新', '将触发条目放在对话之后，新增或改动的条目排在同组末尾。每轮保留全部有效资料。可以单独开启。'],
    stableCache: ['稳定对话前缀', '比较相邻两轮开头相同的消息数。开启分层对话时，沿用同一格式传递历史。能否命中缓存由服务商决定。'],
    pluginSplit: ['插件资料分流', '将能核对来源的摘要和检索资料放在对话之后，按用途分开发送卡片资料。可能改变模型关注的重点。'],
    deepWorld: ['加深世界书扫描', '普通关键词最多回看 6 楼。尊重单条深度、关闭扫描和更深的全局设置。可能触发更多条目。'],
    keepState: ['保留最近状态', '总结时保留最近可识别的状态栏、插图、变量更新和当前候选的变量记录。出现新记录后，旧楼可正常归档。'],
    depth: ['深度条目后移', '让自带的第二层提醒更靠近本轮回复，可能影响原有节奏。'],
    structured: ['卡片指定结构', '按卡片约定的格式回复，方便读取数据。渠道不支持时可能报错。'],
    retrieval: ['本地检索提示', '接受适配器已算好的条目编号调整排序。不加载模型，也不联网。'],
    reconnect: ['断流后续写一次', '需适配器确认断流，最多多发一次请求。点停后不续写。'],
  };
  const plain = m => m.role === 'system' && typeof m.content === 'string' &&
    Object.keys(m).every(key => key === 'role' || key === 'content');
  // 只复用已核对的出厂原文。用户宏、开关、覆盖关系和同文冲突仍逐轮检查。
  const verified = new WeakMap();
  function factoryText(p) {
    const last = verified.get(p);
    if (last && last.id === p.identifier && last.text === p.content) return true;
    const stamp = originals[p.identifier];
    if (heminiStamp(p.content) !== stamp) return false;
    verified.set(p, { id: p.identifier, text: p.content, stamp });
    return true;
  }
  function catalog(settings, enabled, user, overrides) {
    const known = new Map(), occupied = new Set();
    for (const p of settings.prompts) {
      if (!p || !p.content || typeof p.content !== 'string') continue;
      const id = p.identifier, value = p.content.replace(/\{\{user\}\}/g, () => user).trim();
      if (occupied.has(value)) known.set(value, null);
      else if (enabled[p.identifier] === true && p.role === 'system' && !overrides.has(id) && Object.hasOwn(originals, id)
        && !value.includes('{{') && factoryText(p)) known.set(value, p);
      occupied.add(value);
    }
    return known;
  }
  // Depth 注入在酒馆中会失去 identifier。必须同时核对原文、角色、位置、顺序和唯一性。
  function identify(rows, known) {
    const seen = new Set(), conflicts = new Set();
    for (const r of rows) {
      if (!r.id || !plain(r.msg)) continue;
      const p = known.get(r.msg.content.trim());
      if (!p) continue;
      r.factory = verified.get(p);
      if (seen.has(p)) conflicts.add(p);
      seen.add(p);
      if (r.id === p.identifier && p.injection_position !== 1) r.owner = p.identifier;
      if (/^chatHistory-\d+$/.test(r.id) && /^hemini_r18_/.test(p.identifier) &&
        p.injection_position === 1 && p.injection_depth === 2 &&
        p.injection_order >= 900 && p.injection_order <= 904) r.depth = p;
    }
    for (const r of rows) if (r.depth && !conflicts.has(r.depth)) r.owner = r.depth.identifier;
  }

  // 只允许整组移动经过对照的出厂排列。正文标记留在最后，历史内的深度规则不挪位置。
  // 即使某个自定义条目恰好长得一样，只要归属、字段、顺序或边界不吻合，整轮保留原样。
  const fixedOrder = ['hemini_word_count_2000', 'hemini_agency_semi', 'hemini_echo_player',
    'hemini_pace_normal', 'hemini_high_dialogue', 'craft_anti_cliche_kinematics', 'style_1_bright_shuangwen',
    'addon_guided_options', 'addon_scene_clock', 'hemini_slate_cot'];
  function prefix(rows, data, report) {
    if (data.custom_prompt_post_processing || data.stream !== true ||
        !Number.isFinite(data.max_tokens) || data.max_tokens < 8192 || data.stop?.length ||
        !['normal', 'swipe', 'regenerate'].includes(report.type) || rows.at(-1)?.owner !== 'hemini_dynamic_guard') return rows;
    const first = rows.findIndex(r => r.id === 'newMainChat');
    const start = rows.length - 1 - fixedOrder.length;
    if (first < 1 || rows.findLastIndex(r => r.id === 'newMainChat') !== first ||
        start <= first + 1 || rows[start - 1].msg.role !== 'user' ||
        !fixedOrder.every((id, i) => rows[start + i].owner === id)) return rows;
    for (let i = 0; i < start; ++i) {
      const r = rows[i], m = r.msg;
      if (typeof m.content !== 'string' || Object.keys(m).some(k => k !== 'content' && k !== 'role')) return rows;
      if (i <= first) {
        if (m.role !== 'system' || (r.owner !== 'main' && r.owner !== 'craft_character_stance_speech' &&
            !['personaDescription', 'charDescription', 'charPersonality', 'scenario', 'newMainChat'].includes(r.id))) return rows;
      } else if (!HeminiDiagnostics.isHistory(r) ||
        (!['assistant', 'user'].includes(m.role) && (!r.depth || r.owner !== r.depth.identifier))) return rows;
    }
    report.prefixed = fixedOrder.length;
    return [...rows.slice(0, first), ...rows.slice(start, -1), ...rows.slice(first, start), rows.at(-1)];
  }

  function splitWorld(row, entries) {
    if (!plain(row.msg) || !entries?.length || entries.length > 256) return null;
    const pos = row.id === 'worldInfoBefore' ? 0 : row.id === 'worldInfoAfter' ? 1 : -1;
    if (pos < 0) return null;
    const group = entries.filter(e => e?.position === pos).sort((a, b) => b.order - a.order).reverse();
    if (!group.length || group.some(e => typeof e.content !== 'string' || !e.content.trim() || e.disable ||
        e.content.length > 48000 || e.role > 0 || e.outletName || e.group || e.vectorized ||
        AstraContext.sourceTag('', e.content) || /<%|{{|<script\b|hemini:think|registerThinkingStep/i.test(e.content))) return null;
    const join = parts => parts.map(e => e.content).join('\n');
    if (join(group) !== row.msg.content || group.some(e => typeof e.constant !== 'boolean')) return null;
    const fixed = group.filter(e => e.constant), active = group.filter(e => !e.constant);
    if (!active.length) return {entries:group,active:null};
    const part = (list, suffix) => ({ ...row, id: row.id + suffix, msg: { ...row.msg, content: join(list) } });
    return { fixed: fixed.length ? part(fixed, '') : null, active: part(active, '/active'), entries: group };
  }

  function relocate(rows, entries, cfg, report, group) {
    const head = [], world = [], depth = [];
    for (const r of rows) {
      if (cfg.depth && r.depth && r.owner) { depth.push(r); continue; }
      if ((cfg.world || group) && /^worldInfo(Before|After)$/.test(r.id)) {
        const parts = splitWorld(r, entries);
        const active = parts && (group?.(r,parts) || (cfg.world && parts.active));
        if (active) {
          if (parts.fixed) head.push(parts.fixed);
          world.push(active);
          continue;
        }
        report.notes.push('世界书含常驻项、宏、插件内容或来源未完全匹配，保留原位置。');
      }
      head.push(r);
    }
    report.moved = world.length + depth.length;
    return { rows: head, tail: [...world, ...depth] };
  }

  function hasFormat(data) {
    return ['tools', 'tool_choice', 'function_call', 'functions', 'json_schema', 'response_format',
      'responseSchema', 'responseMimeType'].some(k => data[k] != null);
  }

  // 卡作者需要自行处理 JSON 的显示。没有兼容声明便不设置格式，绝不追加文本指令。
  function schema(data, packets, report) {
    const offered = packets.filter(p => p.schema === 1 && p.handlesResponse === true && p.outputSchema);
    if (!offered.length) return;
    const skip = () => { report.notes.push('已有工具、格式冲突或渠道未适配，保留原请求格式。'); };
    if (offered.length !== 1 || hasFormat(data) || !['openai', 'makersuite', 'vertexai'].includes(data.chat_completion_source)) return skip();
    const s = offered[0].outputSchema;
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(s.name || '') || s.value?.type !== 'object' || !s.value.properties) return skip();
    try {
      const text = JSON.stringify(s.value);
      if (text.length > 12000 || /"(?:__proto__|constructor|\$ref)"\s*:/.test(text)) return skip();
      return { name: s.name, value: JSON.parse(text), strict: s.strict !== false, returnInvalid: true };
    } catch { return skip(); }
  }

  function canContinue(turn, ctx, last) {
    const o = turn.result;
    return turn.authorized && !turn.retried && turn.type === 'normal' && !turn.restricted && !turn.automatic &&
      o.upstream === 'disconnect' && o.ended && o.bodyPresent && o.rendered && !o.stopped && !o.conflict &&
      // 正文途中断流，末尾的选项常常还没到。缺整块附加信息不影响已收到的纯正文。
      !o.malformed.length && !o.possibleRefusal && !o.tool && !o.suspectedLoss && !o.recoveredChars &&
      ctx.powerUserSettings?.auto_continue?.enabled === false && !ctx.groupId && typeof ctx.generate === 'function' &&
      !ctx.powerUserSettings?.auto_swipe && !last.extra?.refusal && !last.extra?.blocked && !last.refusal &&
      ctx.chat.at(-1) === last && !last.is_user && !last.is_system && !last.swipe_id && !(last.swipes?.length > 1) &&
      !last.extra?.tool_invocations && !last.extra?.tool_calls && !last.variables && !last.extra?.variables &&
      !last.extra?.image && !last.extra?.media?.length && !D.querySelector('.mes .edit_textarea, .mes .reasoning_edit_textarea, dialog[open]') &&
      last.mes?.length === o.storedChars && heminiStamp(last.mes) === turn.replyStamp &&
      !/<(?:UpdateVariable|StatusPlaceHolderImpl|tool_|events|options|summary|tableEdit|JSONPatch)\b/i.test(last.mes) &&
      !D.querySelector('#send_textarea')?.value?.trim() && !D.getElementById('mes_stop')?.offsetParent;
  }
  return { switches, factoryText, catalog, identify, prefix, splitWorld, relocate, hasFormat, schema, canContinue };
})();

// 仅整理本轮已核对的副本。上轮只留下短指纹，不能用来找回、补写或省略任何原文。
const HeminiLayers = (() => {
  const plugins = new Map([
    ['summary', ['1_memory', '插件摘要', 'memory']],
    ['vectorsMemory', ['3_vectors', '对话检索', 'memory']],
    ['smartContext', ['chromadb', '外部记忆', 'memory']],
    ['vectorsDataBank', ['4_vectors_data_bank', '资料库检索', 'lore']],
  ]);
  const labels = { memory:'卡片记忆', lore:'卡片资料', event:'当前事件', rule:'卡片规则' };
  const opaque = t => !t.trim() || t.length>48000 || AstraContext.sourceTag('',t) ||
    /{{|<%|%>|<(?:script|style|html|iframe|!doctype|svg|details|table|code|pre)\b/i.test(t);
  // 在分流改写前核对整组来源，不能把普通系统指令拆成关键词进行模糊去重。
  function references(rows,ctx,entries) {
    const parts=new Set(), bundles=[];
    for (const row of rows) {
      const m=row.msg;
      if (m.role!=='system' || typeof m.content!=='string' || row.owner || row.world || row.depth) continue;
      if (/^worldInfo(Before|After)$/.test(row.id)) {
        const world=HeminiAdvanced.splitWorld(row,entries);
        if (world) for (const e of world.entries) parts.add(e.content.trim());
        continue;
      }
      const info=plugins.get(row.id), p=info && ctx.extensionPrompts?.[info[0]];
      if (p && p.role===0 && [0,2].includes(p.position) && p.value===m.content && !opaque(p.value) &&
          p.value.includes('\n') && bundles.length<plugins.size) bundles.push(p.value);
    }
    return {parts,bundles};
  }
  function begin(rows, cfg, ctx, data, report, prev) {
    if (!(cfg.worldDelta || cfg.pluginSplit || cfg.stableCache) ||
        rows.some(({msg:m}) => !['user','assistant','system'].includes(m.role) ||
          typeof m.content!=='string' || Object.keys(m).some(k=>k!=='role' && k!=='content'))) return;
    const scope = heminiStamp(JSON.stringify([data.chat_completion_source,data.custom_url,data.model,data.custom_prompt_post_processing,
      data.use_sysprompt,cfg.worldDelta,cfg.pluginSplit,cfg.stableCache,cfg.toolSession,cfg.world,cfg.depth,cfg.prefix]));
    const prior = prev?.layers?.scope===scope ? prev.layers : null;
    const next = {scope};
    const counts = {same:0, added:0, changed:0, removed:0};
    const catalog = new Map(), held = new Set();
    const before = rows.findIndex(HeminiDiagnostics.isHistory);
    const enabled = cfg.worldDelta && before>0;
    const headroom = enabled && rows.some(r=>/^worldInfo(Before|After)$/.test(r.id))
      ? AstraContext.room(rows.map(({msg})=>({msg})),Number(ctx.chatCompletionSettings.openai_max_context),data,0).free : Infinity;
    // 固定条目留在原位。触发条目按首次基线和后续变动分区。变动项不会在下一轮又跳回前面。
    // 同一区内沿用酒馆顺序。所有分组均从本轮事件重建，撤销激活后立即消失。
    function group(row, parts) {
      if (!enabled || headroom<32 || rows.indexOf(row)>=before || rows.filter(r=>r.id===row.id).length!==1) return;
      const seen = new Set(), candidates = [];
      for (const e of parts.entries) {
        if (typeof e.world!=='string' || !e.world.trim() || e.world.length>512 || !Number.isSafeInteger(e.uid) ||
            e.uid<0 || !Number.isFinite(e.order) || opaque(e.content)) return;
        const key = heminiStamp(JSON.stringify([row.id,e.world,e.uid]));
        if (seen.has(key)) return;
        seen.add(key);
        if (!e.constant) candidates.push([key,e]);
      }
      const lastGroup = prior?.world?.get(row.id);
      const old = lastGroup?.size ? lastGroup : null;
      const current = new Map(), stable = [], recent = [];
      for (const [key,e] of candidates) {
        const stamp = heminiStamp(e.content)+'/'+e.order, last = old?.get(key);
        const same = last?.stamp===stamp;
        const base = !old || (same && last.base);
        (base ? stable : recent).push(e.content);
        current.set(key,{stamp,base});
        if (old) counts[same ? 'same' : last ? 'changed' : 'added']++;
      }
      catalog.set(row.id,current);
      if (!candidates.length) return;
      if (!old?.size) held.add(row.id);
      return { ...parts.active, msg:{role:'system', content:stable.concat(recent).join('\n')} };
    }
    function extract(list) {
      const memory = [], lore = [], keep = [];
      if (cfg.pluginSplit && before>0) {
        for (const [index,r] of list.entries()) {
          const info = plugins.get(r.id), p = info && ctx.extensionPrompts?.[info[0]];
          if (!p || index>=before || r.owner || r.depth || r.world || r.msg.role!=='system' ||
              p.role!==0 || ![0,2].includes(p.position) || p.value!==r.msg.content || opaque(p.value) ||
              list.filter(other=>other.id===r.id).length!==1) { keep.push(r); continue; }
          (info[2]==='memory' ? memory : lore).push({...r, layer:info[1], category:info[2], tail:true});
        }
      }
      const tail = [...memory,...lore];
      if (tail.length) {
        report.pluginRows = tail.length;
        report.notes.push('已分开传递插件记忆 '+memory.length+' 条、资料 '+lore.length+' 条。');
      }
      return {rows:tail.length ? keep : list,tail};
    }
    // 这里只能接触 AstraContext 已通过可见性、去重和额度检查的最终选择。
    function cards(plan, available, overhead, cap) {
      if (!cfg.pluginSplit || plan.cards.length<2) return;
      const types = new Map();
      for (const {type,text} of plan.cards) {
        if (opaque(text)) return;
        const key = ['memory','promise'].includes(type) ? 'memory' :
          ['rule','event'].includes(type) ? type : 'lore';
        if (!types.has(key)) types.set(key,[]);
        types.get(key).push(text);
      }
      if (types.size<2) return;
      const groups = Array.from(types, ([key,parts])=>({ id:'@card/'+key, layer:labels[key],
        category:key==='memory'?'memory':'lore', tail:true, msg:{role:'system',content:parts.join('\n')} }));
      const cost = groups.reduce((v,r)=>v+AstraContext.cost(r.msg.content)+overhead,0);
      if (cost>Math.min(available,cap+overhead)) return;
      report.cardGroups = groups.length;
      report.notes.push('卡片资料按用途分为 '+groups.length+' 组。');
      return {groups,cost};
    }
    function finish(snap) {
      if (enabled) {
        for (const [id,old] of prior?.world || []) {
          if (!catalog.has(id) && rows.some(r=>r.id===id)) continue;
          for (const key of old.keys()) if (!catalog.get(id)?.has(key)) counts.removed++;
        }
        next.world = catalog;
        if (held.size || counts.same || counts.added || counts.changed || counts.removed) {
          report.worldDelta = {...counts,initial:held.size};
          if (held.size) report.notes.push('已为 '+held.size+' 组触发世界书建立比较基线。');
          if (counts.added || counts.changed || counts.removed || counts.same)
            report.notes.push('世界书沿用 '+counts.same+' 条，新增 '+counts.added+' 条，更新 '+counts.changed+' 条，撤下 '+counts.removed+' 条。');
        }
      }
      snap.layers = next;
      if (!cfg.stableCache || !snap.provider || data.messages.length>2048) return;
      const mode = heminiStamp(JSON.stringify([snap.provider,data.tools,data.tool_choice,data.reasoning_effort,
        !!snap.toolHistory,!!snap.toolForm,!!snap.toolContext,!!report.channel?.session]));
      const previous = prior?.mode===mode ? prior.signatures : null;
      const signatures = [];
      let common = 0, size = 0;
      for (const m of data.messages) {
        const line = JSON.stringify(m);
        if ((size+=line.length)>320000) return;
        const stamp = heminiStamp(line);
        if (previous && common===signatures.length && stamp===previous[common]) common++;
        signatures.push(stamp);
      }
      next.mode=mode; next.signatures=signatures;
      report.prefixMatch={common:previous ? common : null,total:signatures.length};
      report.notes.push(previous ? '发包前 '+common+' 条完整消息与上轮相同，实际缓存以服务商回执为准。' :
        '已记录本轮消息指纹，下一轮同通道可比较开头。');
    }
    return {group:enabled ? group : null,extract,cards,finish};
  }
  return {begin,references};
})();

// 只给本次酒馆扫描增加可用楼层。由原世界书判断关键词、条件、可见性和额度。
const HeminiTurnState = (() => {
  const depth = 6;
  function scan(payload) {
    const value = id => {
      const a=D.getElementById(id), b=D.getElementById(id+'_counter');
      if (!a || !b || !/^\d+$/.test(b.value) || Number(a.value)!==Number(b.value)) return;
      return Number(b.value);
    };
    const from=value('world_info_depth');
    // 逐条深度会取代宿主的动态扩搜。玩家开启最少激活数时，完全沿用酒馆算法。
    if (!(from>0 && from<depth) || value('world_info_min_activations')!==0) return;
    const lists=['characterLore','chatLore','globalLore','personaLore'].map(key=>payload?.[key]);
    if (!lists.every(Array.isArray) || lists.reduce((n,l)=>n+l.length,0)>2048) return;
    const edits=[];
    let delegated=0;
    for (const list of lists) {
      for (const [i,e] of list.entries()) {
        if (!e || e.disable || e.constant) continue;
        delegated++;
        if (e.vectorized || e.group || e.outletName || e.scanDepth!=null ||
            e.sticky || e.cooldown || e.delay || e.delayUntilRecursion || e.role>0 ||
            ![0,1,4].includes(e.position) || typeof e.content!=='string' || e.content.length>48000 ||
            /<%|{{|@@|<(?:script|iframe|UpdateVariable|StatusPlaceHolderImpl)\b/i.test(e.content) ||
            !Array.isArray(e.key) || !e.key.length || e.key.length>64 ||
            e.key.some(k=>typeof k!=='string' || !k.trim() || k.length>200 || /^\s*\/|{{|<%/.test(k)) ||
            e.keysecondary?.length || (e.useProbability && e.probability!==100)) continue;
        const desc=Object.getOwnPropertyDescriptor(list,i);
        if (!desc?.writable || desc.value!==e) return;
        delegated--;
        edits.push({list,i,e,copy:{...e,scanDepth:depth}});
      }
    }
    if (!edits.length && !delegated) return;
    // 保持世界书缓存和条目对象不动。只在事件交出的临时列表中替换引用。
    let written=0;
    try {
      for (const {list,i,copy} of edits) { list[i]=copy; written++; }
    } catch {
      for (const {list,i,e,copy} of edits.slice(0,written)) {
        try { if (list[i]===copy) list[i]=e; } catch {}
      }
      return;
    }
    return {count:edits.length,from,depth,delegated};
  }

  const own=(o,k)=>o && Object.getOwnPropertyDescriptor(o,k)?.value;
  function hasRecord(m,nonempty=false) {
    const swipe=m?.swipe_id ?? 0, slots=own(m,'variables');
    if (!Number.isSafeInteger(swipe) || swipe<0 || !Array.isArray(slots)) return false;
    const state=own(own(slots,swipe),'stat_data');
    if (!state || typeof state!=='object') return false;
    if (!nonempty) return true;
    // 空的初始化容器不足以取代最近的有效状态。只确认存在字段，不读取字段值。
    for (const key in state) if (Object.hasOwn(state,key)) return true;
    return false;
  }
  const flags=new WeakMap();
  function markers(m) {
    const raw=m.mes, last=flags.get(m);
    if (last?.raw===raw) return last?.bits || 0;
    if (typeof raw!=='string' || raw.length>96000) return 0;
    let bits=0;
    if (/<(?:status|character_status|状态栏|角色状态|updatevariable|img\b|插图>|illustration>)|!\[/i.test(raw)) {
      const s=raw.replace(/^\s*(?:【reply】\s*)?<(think|thinking)>[\s\S]*?<\/\1>/i,'');
      if (!/<\/?think(?:ing)?>|<script\b|\x60{3}/i.test(s)) {
        // 只认成对非空块。状态栏占位符没有状态，不替代上轮有效资料。
        // 只认明确的图像语法，不猜测泛用标签、代码块或普通链接。图片与变量各自接替。
        if (!/<%|{{|data:\s*image\//i.test(s) &&
            (/<img\s+[^<>]{0,512}?\bsrc\s*=\s*["'][^"'<>]{1,2048}["'][^<>]{0,512}>/i.test(s) ||
             /!\[[^\]\n]{0,256}\]\([^()\s]{1,2048}\)/.test(s) ||
             /<(插图|illustration)>[^<>]{1,2048}<\/\1>/i.test(s))) bits|=8;
        const re=/<(\/?)(status(?:bar|_bar|block|_panel)?|character_status|状态栏|角色状态|updatevariable)>/gi;
        let tag='',at=0;
        for (const x of s.matchAll(re)) {
          const name=x[2].toLowerCase();
          if (!x[1]) { tag=name; at=x.index+x[0].length; }
          else {
            if (name===tag && s.slice(at,x.index).trim()) bits|=name==='updatevariable'?2:1;
            tag='';
          }
        }
      }
    }
    flags.set(m,{raw,bits});
    return bits;
  }
  function protect(chat,first,owned=null,end=chat.length-1) {
    const pins=new Set();
    if (!Number.isInteger(first)) return pins;
    // 只看本分支可见记录。回溯时额外允许调用方已核对卷、候选和原文的本预设隐藏楼。
    let held=0;
    for (let i=end; i>=first && held!==15; --i) {
      const m=chat[i];
      if (!m || m.is_user || ((m.is_system || m.extra?.hemini_archive) && !owned?.has(i))) continue;
      const bits=markers(m) | (hasRecord(m,true) ? 4 : 0);
      if (bits & ~held) { pins.add(i); held|=bits; }
    }
    return pins;
  }
  return {scan,hasRecord,protect};
})();

// 只比较酒馆 SETTINGS_READY 时刻的消息。后续插件和服务端转换仍可能改变实际入模内容。
const HeminiDiagnostics = (() => {
  const native = new Set(['main', 'personaDescription', 'worldInfoBefore', 'charDescription', 'charPersonality',
    'scenario', 'worldInfoAfter', 'dialogueExamples', 'chatHistory', 'newMainChat', 'newChat', SUMMARY_EXT_KEY]);
  const roleOf = m => ['user', 'system', 'assistant', 'tool'].includes(m.role) ? m.role : 'other';
  const isHistory = r => /^chatHistory(?:-\d+)?$/.test(r.id);
  const source = r => r.owner || r.layer || (isHistory(r) ? '历史对话' : native.has(r.id) ? r.id :
    /^worldInfo(Before|After)\/active$/.test(r.id) ? '触发世界书' : r.id === '@card' ? '分级资料' :
      r.id === '@recall' ? '旧卷召回' : '其他来源');
  const tagOf = r => AstraContext.sourceTag(r.id, r.msg.content);
  const encoder = typeof TextEncoder === 'undefined' ? null : new TextEncoder();
  const simpleKeys = new Set(['role', 'content', 'name']);
  // 只接受本轮转交的原始计数字段。不补零，不从字节相似度或显示长度推算实际缓存。
  function usage(value) {
    if (!value || typeof value !== 'object') return null;
    const v = value.usage ?? value.usageMetadata ?? value;
    const count = n => Number.isSafeInteger(n) && n >= 0 ? n : undefined;
    const input = count(v.prompt_tokens ?? v.promptTokenCount ?? v.input_tokens);
    const output = count(v.completion_tokens ?? v.candidatesTokenCount ?? v.output_tokens);
    const cached = count(v.prompt_tokens_details?.cached_tokens ?? v.cachedContentTokenCount ?? v.input_tokens_details?.cached_tokens);
    if (input == null && output == null) return null;
    const result = {};
    if (input != null) result.input = input;
    if (output != null) result.output = output;
    if (cached != null && input != null && cached <= input) result.cached = cached;
    return result;
  }
  const category = (r, lastInput) => r.owner ? 'preset' : r.category ? r.category :
    r.world ? 'lore' :
    r.id === '@recall' || r.id === SUMMARY_EXT_KEY ? 'memory' :
    r.id === '@card' || /^worldInfo/.test(r.id) ? 'lore' :
    isHistory(r) ? r === lastInput ? 'turn' : 'history' :
    native.has(r.id) ? 'card' : 'other';
  const safeText = s => s
    .replace(/(?:https?:\/\/|data:|blob:)[^\s"'<>]*/gi, '〔链接已省略〕')
    .replace(/(?:bearer\s+|sk-|AIza)[\w./+=-]{6,}/gi, '〔已遮蔽〕')
    .replace(/(?:api[_-]?key|authorization|token|password|cookie|secret|密码|密钥)["'\s]*[:=：][^\r\n]*/gi, '〔已遮蔽〕')
    .replace(/<(?:think(?:ing)?|reasoning)\b[^>]*>[\s\S]*?(?:<\/(?:think(?:ing)?|reasoning)\s*>|$)/gi, '〔思考已省略〕');
  function preview(msg, remaining) {
    const role = roleOf(msg);
    if (role === 'tool' || msg.tool_calls) return { role, content: '〔工具内容已省略〕' };
    const take = s => {
      if (remaining.n <= 0 || typeof s !== 'string') return '〔省略〕';
      const t = s.slice(0, Math.min(8192, remaining.n)); remaining.n -= t.length;
      return safeText(t) + (t.length < s.length ? '〔截短〕' : '');
    };
    const content = Array.isArray(msg.content) ? msg.content.slice(0, 32).map(p =>
      p?.type === 'text' ? { type: 'text', text: take(p.text) } : { type: 'media', omitted: true }) : take(msg.content);
    return { role, content };
  }
  function describe(rows, data, report, capture, capacity) {
    const layout = [], view = [], markers = new Set(), parts = [], used = { n: 64000 };
    let zone = 1, total = 2, prefixCount = 0, exact = report.mode === 'full', chars = 0, media = 0, estimate = 0;
    let tools = 0, latestUser = null, lastHistory = rows.findLastIndex(isHistory);
    const dynamic = new Map(), seen = new Set();
    const lastInput = rows.findLast(r => isHistory(r) && !r.world && r.msg.role === 'user');
    const breakdown = {};
    for (let i = 0; i < rows.length; ++i) {
      const r = rows[i], m = r.msg, role = roleOf(m), id = source(r);
      const t = typeof m.content === 'string' ? m.content : '';
      if (isHistory(r)) zone = 2;
      if (r.tail || (lastHistory >= 0 && i > lastHistory)) zone = 3;
      if (zone === 1) prefixCount++;
      let n = t.length, tokens = r.estimate ?? AstraContext.cost(t);
      if (Array.isArray(m.content)) {
        for (const part of m.content) {
          if (part?.type === 'text' && typeof part.text === 'string') { n += part.text.length; tokens += AstraContext.cost(part.text); }
          else media++;
        }
      }
      if (m.tool_calls || role === 'tool') tools++;
      if (role === 'user') latestUser = n || (Array.isArray(m.content) && m.content.length);
      chars += n;
      estimate += tokens;
      const key = category(r, lastInput);
      if (tokens) breakdown[key] = (breakdown[key] || 0) + tokens;
      const marker = r.owner || role === 'user' ? '' : tagOf(r);
      if (marker) markers.add(marker);
      if (r.owner && seen.has(r.owner)) markers.add('重复规则');
      if (r.owner) seen.add(r.owner);
      if (r.owner || r.tail || r.id === SUMMARY_EXT_KEY || /^worldInfo/.test(r.id)) {
        // 宏替换或卡片补充后必须按最终文字重新计算。同名来源可能有多条，按发送顺序合并。
        const stamp = r.factory?.text === t ? r.factory.stamp : heminiStamp(t);
        dynamic.set(id, dynamic.has(id) ? dynamic.get(id) + '|' + stamp : stamp);
      }
      layout.push({ zone, role, source: id, chars: n, category: key, tokens });
      if (capture) view.push(preview(m, used));
      // 含媒体、签名、工具参数、未知对象时只统计形状。不缓存原对象或媒体的任何片段。
      if (!exact || typeof m.content !== 'string' || chars > 256000 || Object.keys(m).some(k => !simpleKeys.has(k))
        || (m.name != null && typeof m.name !== 'string') || /data:[^\s,]{1,128};base64,/i.test(t)) {
        exact = false; continue;
      }
      const item = JSON.stringify(m);
      parts.push(item);
      total += item.length + (i ? 1 : 0);
    }
    if (latestUser === 0) report.notes.push('最近一条用户消息为空。');
    const limit = AstraContext.outputLimit(data);
    if (limit > 0 && limit < 512) report.notes.push('输出上限较低，本轮可能写不完。');
    else if (limit >= 512 && limit <= 4096 && rows.some(r => r.owner === 'hemini_word_count_2000'))
      report.notes.push(report.words ?
        '本轮正文目标为 ' + report.words.min + '～' + report.words.max + ' 字。若经常截断，可在「生成」调高输出上限。' :
        '当前输出上限可能容不下约 2000 字正文和附加内容。若经常截断，可在酒馆把回复上限调到 8192 或更高。');
    if (data.stop?.length) report.notes.push('当前渠道设置了停止词。');
    if (markers.has('重复规则')) report.notes.push('检查到重复的 Hemini 条目，建议核对预设。');
    if (data.tools || tools || media) report.notes.push('估算仅含可见文本，未计媒体、工具定义和非文本开销。');
    report.layout = layout;
    report.metrics = { chars, estimate, media, tools, prefixCount, markers: [...markers], breakdown,
      capacity: Number.isSafeInteger(capacity) && capacity > 0 ? capacity : null,
      outputLimit: Number.isSafeInteger(limit) && limit > 0 ? limit : null };
    if (capture) report.preview = { type: report.type, stream: !!data.stream, messages: view };
    if (report.mode !== 'full') return { dynamic, wire: null };
    if (!exact || total > 320000 || !encoder) {
      report.notes.push('本轮有非纯文本、超大内容或编码能力不足，跳过字节比较。');
      return { dynamic, wire: null };
    }
    const wire = encoder.encode('[' + parts.join(',') + ']');
    const provider = heminiStamp([data.chat_completion_source, data.model, data.use_sysprompt,
      data.custom_prompt_post_processing, data.reasoning_effort, !!data.tools, !!data.json_schema].join('\n'));
    return { dynamic, wire, prefixCount, provider, layout };
  }

  function compare(prev, curr, report) {
    if (!curr.wire) return;
    report.bytes = curr.wire.length;
    if (!prev?.wire) return;
    const a = prev.wire, b = curr.wire;
    // 编码结果按四字节比较，遇到不同再回到字节定位。视图与原数组共用内存。
    const length = Math.min(a.length, b.length), blocks = Math.floor(length / 4);
    const left = new Uint32Array(a.buffer, a.byteOffset, blocks), right = new Uint32Array(b.buffer, b.byteOffset, blocks);
    let i = 0, index = 0;
    while (i < blocks && left[i] === right[i]) i++;
    let offset = i * 4;
    while (offset < length && a[offset] === b[offset]) offset++;
    const same = a.length === b.length && offset === b.length;
    if (!same) {
      let quoted = false, escaped = false, depth = 0;
      for (let i = 0; i < offset; i++) {
        const c = a[i];
        if (quoted) { if (escaped) escaped = false; else if (c === 92) escaped = true; else if (c === 34) quoted = false; }
        else if (c === 34) quoted = true;
        else if (c === 123 || c === 91) depth++;
        else if (c === 125 || c === 93) depth--;
        else if (c === 44 && depth === 1) index++;
      }
      if (!quoted && depth === 1 && (a[offset] === 93 || b[offset] === 93)) index++;
    }
    // 历史起点相同且差异落在历史区或之后，前部即稳定。不再把整个设定区编码第二遍。
    const stable = !!prev.prefixCount && prev.prefixCount === curr.prefixCount && (same || index >= prev.prefixCount);
    const entry = curr.layout[index] || prev.layout[index];
    report.lcp = { bytes: offset, previous: a.length, percent: Math.floor(1000 * offset / a.length) / 10,
      stable, first: same ? null : { index: index + 1, source: entry?.source || '消息数量', role: entry?.role || '' },
      providerChanged: prev.provider !== curr.provider };
    if (report.lcp.providerChanged) report.notes.push('渠道、模型或转换配置已变，不能据此前缀推算缓存。');
  }

  function delta(prev, current) {
    const added = [], changed = [], removed = [];
    for (const [k, v] of current) {
      if (!prev?.has(k)) added.push(k);
      else if (prev.get(k) !== v) changed.push(k);
    }
    if (prev) for (const k of prev.keys()) if (!current.has(k)) removed.push(k);
    return { added, changed, removed };
  }
  return { describe, compare, delta, isHistory, safeText, usage };
})();

// 仅处理明确属于酒馆历史区的旧助手消息。既不遍历 chat 原文做替换，也不更改插件提供的对象。
const HeminiHistory = (() => {
  const originals = {"8c14a9f0-31b2-4e7a-9c11-01a5b7d2e001":"126.1730366290.761344788","8c14a9f0-31b2-4e7a-9c11-01a5b7d2e012":"144.1272506250.1433481236","8c14a9f0-31b2-4e7a-9c11-01a5b7d2e002":"245.2975363471.2474982729"};
  const codes = { think: '001', thinking: '001', options: '002', mind: '012', mind_veil: '012', mind_log: '012' };
  const clocks = /<clock>\s*[^|｜<>\r\n]+(?:[|｜][^|｜<>\r\n]+){3}\s*<\/clock>/i;
  const textParts = msg => Array.isArray(msg.content) ? msg.content.filter(p => p?.type === 'text').map(p => p.text) : [msg.content];

  function cleanText(original, removeClock, enabled, deep, safeState) {
    if (typeof original !== 'string' || original.length > 96000 || !original.includes('<') ||
        /<%|\x60\x60\x60|<script\b|<pre\b|<code\b/i.test(original)) return original;
    // 同名嵌套、跨段、缺尾、标签互相交错都放过。一次扫描，以免残缺标签造成大量回溯。
    // 单词边界也会命中 options-menu、mind地图 等卡片自定义名称。只认完整的标签名。
    const re = /<(\/?)(think(?:ing)?|options|mind(?:_veil|_log)?|clock|UpdateVariable|summary|comment|events|game|story_body|tool_call|tool_result|StatusPlaceHolderImpl)(?=[\s>]|\/\s*>)[^<>]*>/gi;
    const stack = [], remove = [];
    for (const match of original.matchAll(re)) {
      const name = match[2].toLowerCase();
      const outer = stack.at(-1)?.name;
      if ((outer === 'think' || outer === 'thinking') && name !== outer) continue;
      if (/\/\s*>$/.test(match[0])) {
        if (!stack.length && safeState && name === 'statusplaceholderimpl') remove.push([match.index, match.index + match[0].length]);
        continue;
      }
      if (!match[1]) {
        if (stack.length > 32) return original;
        stack.push({ name, start: match.index, nested: stack.length > 0 });
        if (stack.length > 1) stack[0].nested = true;
        continue;
      }
      const open = stack.pop();
      if (!open || open.name !== name) return original;
      if (open.nested) continue;
      const right = match.index + match[0].length;
      const eligible = (codes[name] && enabled.has(codes[name])) ||
        (name === 'clock' && removeClock && clocks.test(original.slice(open.start, right))) ||
        (name === 'updatevariable' && safeState) || (deep && (name === 'summary' || name === 'comment'));
      if (eligible) remove.push([open.start, right]);
    }
    if (stack.length) return original;
    let start = 0, value = '';
    for (const [l, r] of remove) { value += original.slice(start, l); start = r; }
    value += original.slice(start);
    if (deep) value = value.replace(/<!--\s*-->/g, '').replace(/\n{4,}/g, '\n\n');
    // 不能清空消息，也不在历史中补写占位台词。
    return value.trim() && value.length < original.length ? value : original;
  }

  function clean(rows, cfg, settings, report, stateReady, extensions) {
    if (cfg.clean === 'off') return;
    const allowed = extensions?.preset_allowed_regex, name = settings.preset_settings_openai;
    if (extensions?.disabledExtensions?.includes('regex') ||
        (name && extensions && !allowed?.openai?.includes(name))) {
      report.notes.push('酒馆未启用本预设正则，保留旧楼原文。');
      return;
    }
    const list = settings.extensions?.regex_scripts;
    const enabled = new Set();
    if (Array.isArray(list)) for (const rx of list) {
      if (!rx || !Object.hasOwn(originals, rx.id) || !rx.promptOnly || rx.disabled || rx.enabled === false) continue;
      const stamp = heminiStamp(JSON.stringify([rx.findRegex, rx.replaceString, rx.placement, rx.minDepth, rx.maxDepth, rx.trimStrings]));
      if (stamp === originals[rx.id]) enabled.add(rx.id.slice(-3));
    }
    const standard = cfg.clean === 'standard' || cfg.clean === 'deep';
    const deep = cfg.mode === 'full' && cfg.clean === 'deep';
    if (!standard) enabled.delete('012');
    const history = rows.filter(r => HeminiDiagnostics.isHistory(r) && r.msg.role === 'assistant');
    let hasClock = false;
    for (let i = history.length - 1; i >= 0; --i) {
      const r = history[i], m = r.msg;
      if (m.tool_calls || m.tool_call_id || m.signature || m.reasoning || m.extra || m.function_call) continue;
      const hasCurrent = textParts(m).some(s => typeof s === 'string' && clocks.test(s));
      const oldClock = hasClock;
      if (hasCurrent) hasClock = true;
      const latest = i === history.length - 1;
      let repaired=false;
      const clean = s => {
        const fixed=cfg.formatRepair && !Array.isArray(m.content) ? HeminiDisplay.boundaries(s) : s;
        repaired ||= fixed!==s;
        if (latest && !repaired) return s;
        // 最新楼仅在补全后处理原本授权清理的思考和选项。状态、时间和其他结构不动。
        return latest ? cleanText(fixed,false,new Set([...enabled].filter(k=>k==='001'||k==='002')),false,false)
          : cleanText(fixed,standard && oldClock,enabled,deep,standard && stateReady);
      };
      const parts = Array.isArray(m.content);
      let saved = 0;
      const content = parts ? m.content.map(p => {
        if (p?.type !== 'text' || typeof p.text !== 'string') return p;
        const text = clean(p.text);
        saved += p.text.length - text.length;
        return text === p.text ? p : { ...p, text };
      }) : clean(m.content);
      if (!parts && typeof content === 'string') saved = m.content.length - content.length;
      if (saved > 0 || repaired) {
        r.msg = { ...m, content };
        report.saved += Math.max(0,saved); report.cleaned++;
      }
    }
    return true;
  }
  return { clean };
})();

// 潮痕 · 请求回执。沿用设置页票根、文字、纸纹与滑块，最长相同前缀用一把刻尺表示。
function createProtocolUI(semantic) {
  const id = 'hemini-protocol-host';
  const tabs = { health: '本轮诊断', packet: '消息预览', routing: '资料去向' };
  const modes = { full: '满血', lite: '兼容', off: '原生' };
  const levels = { off: '关闭', light: '轻度', standard: '标准', deep: '深度' };
  const reasons = { unknown: '未提供', stop: '正常结束', length: '达到上限', blocked: '服务端拦截',
    error: '连接异常', disconnect: '连接中断', tool: '调用工具' };
  const retryLabels = { running: '正在同楼重抽', received: '已收到新回复', repeat: '仍是短答，已停止重试',
    pending: '等待酒馆完成上一轮', budget: '等待时间不足，保留已有回复',
    interrupted: '重试已中断', failed: '未收到可用的新回复', timeout: '未收到文字，已停止重试' };
  const part = { clock: '时间栏', options: '选项', think: '思考块', thinking: '思考块', mind: '心声',
    mind_veil: '遮盖心声', mind_log: '独白', updatevariable: '变量更新', events: '事件' };
  const role = { system: '设定', user: '用户', assistant: '角色', tool: '工具', other: '其他' };
  const friendly = {
    main: '总纲', personaDescription: '用户设定', charDescription: '角色描述', charPersonality: '角色性格',
    scenario: '场景', dialogueExamples: '对话示例', worldInfoBefore: '前置世界书', worldInfoAfter: '后置世界书',
    newMainChat: '对话起点', newChat: '对话起点', hemini_memory_summary: '剧情档案',
    hemini_slate_cot: '思维链', hemini_cot_full_mode: '完整思维链', hemini_dynamic_guard: '正文标记',
    hemini_high_dialogue: '对白', craft_character_stance_speech: '人物立场', craft_anti_cliche_kinematics: '自然文笔',
    addon_guided_options: '行动选项', addon_scene_clock: '时间栏', addon_story_summary: '剧情摘要', addon_mvu_force: '状态栏、插图与 MVU 同步', hemini_pov_dual: '双视角',
    hemini_echo_player: '复述玩家对话', hemini_word_count_2000: '篇幅',
  };
  const displayName = key => friendly[key] || (/^hemini_r18/.test(key) ? '亲密挡位' : /^hemini_pace/.test(key) ? '推进速度' :
    /^hemini_pov/.test(key) ? '叙事视角' : /^style_/.test(key) ? '文风' : /^hemini_agency/.test(key) ? '叙事控制' :
    /^hemini_mind/.test(key) ? '内心模式' : key);
  let api, host, root, releaseTheme, restoreFocus, tab = 'health', index = 0;
  const label = r => r?.retry === 'timeout' ? '重试等待超时' : HeminiResponse.labels[r?.result?.classification] || '等待发言';
  function channelName(r) {
    const c = r?.channel;
    if (!c) return '';
    const direct = c.stream ? '直出流式' : '普通直出';
    if (c.path === 'direct') return c.reason ? '已回退到酒馆原通道 · ' + c.reason : direct;
    if (c.path === 'pending') return c.updates ? '工具正文 · 正在接收文字' : '工具正文 · 等待文字';
    if (c.path === 'tool') return '工具正文 · ' + (!c.updates ? '未收到可用正文' : c.incomplete ? '部分收到' : c.updates > 1 ? '分次到达' : '整段到达');
    if (c.path === 'text') return c.incomplete ? '已请求工具 · 未收到可用回复' : '已请求工具 · 只收到普通文字';
    if (c.path === 'external') return '酒馆原通道 · 其他工具接管';
    return c.path === 'stopped' ? '工具正文 · 已停止' : '工具正文 · 接收中断';
  }
  const btn = (cmd, text, cls = 'quiet', attr = '') => '<button type="button" class="' + cls + '" data-p="' + esc(cmd) + '" ' + attr + '>' + esc(text) + '</button>';
  const head = title => '<div class="sec-lbl">' + esc(title) + '</div>';
  const line = (title, desc, end, stack = false) => '<div class="set-row' + (stack ? ' stack-sm' : '') +
    '"><div class="set-copy"><span class="set-title"><b>' + esc(title) + '</b></span>' +
    (desc ? '<small>' + esc(desc) + '</small>' : '') + '</div>' + end + '</div>';
  const note = text => '<p class="p-note">' + esc(text) + '</p>';
  const field = (title, value) => '<div class="p-row"><span>' + esc(title) + '</span><p>' + esc(String(value)) + '</p></div>';
  const fold = (title, body) => '<details class="fold"><summary><span>' + esc(title) + '</span></summary><div class="fold-body">' + body + '</div></details>';
  const group = (...parts) => '<div class="p-caption">' + parts.filter(Boolean).map(s => '<span>' + esc(s) + '</span>').join('') + '</div>';
  const sw = (name, value, title, locked) => toggleSwitch(name, value, title, locked).replace('data-act=', 'data-p=');

  const oldScriptNotice = () => HeminiToolBody?.legacyActive(adapter.getST()) ?
    '旧版独立脚本仍在运行，可能接管当前预设。请保存草稿，等本轮结束后刷新酒馆。' : '';
  function section(locked, page = 'engine') {
    const { records, config: c, connected, canRepair } = api.snapshot(true), r = records[0];
    const full = c.mode === 'full', off = c.mode === 'off';
    const title = s => '<h3 class="sec-lbl">' + esc(s) + '<span class="tag teal">即时</span></h3>';
    const row = (key, desc, control, stack) => '<div data-setting="' + key + '">' +
      line(titleOf(key), desc, control, stack) + '</div>';
    const action = (name, text) => '<button type="button" class="quiet" data-act="protocol|' + name + '"' +
      (locked ? ' disabled' : '') + '>' + esc(text) + '</button>';
    const seg = (name, items, value, disabled = false) =>
      '<div class="seg-switch" role="group" aria-label="' + esc(titleOf(name === 'mode' ? 'protocol' : name === 'memory' ? 'long' : 'clean')) + '">' +
      Object.entries(items).map(([k, v]) => '<button type="button" class="seg-chip" aria-pressed="' +
        (value === k) + '" data-act="protocol|' + name + '|' + k + '"' +
        (locked || disabled || (name === 'clean' && k === 'deep' && !full) ? ' disabled' : '') + '>' + esc(v) + '</button>').join('') + '</div>';
    const flag = (key, id = key, disabled = !full, desc = hintOf(id)) =>
      row(id, desc, toggleSwitch('protocol|flag|' + key, !!c[key], titleOf(id), locked || disabled));

    if (page === 'engine') {
      const status = oldScriptNotice() || (!connected ? '当前客户端沿用原生发送。' : off ? '原生发送' :
        [channelName(r), label(r), r?.lcp ? '开头相同 ' + r.lcp.percent + '%' : ''].filter(Boolean).join(' · '));
      return row('receipt', status, action('open|health', '查看详情')) + title('回复异常时') +
        flag('formatRepair', 'formatRepair', !canRepair, canRepair ? hintOf('formatRepair') : '当前酒馆未提供显示接口，已沿用原排版。') +
        flag('apologyRetry', 'retry', !full, full ?
          'PG Gemini 只收到模板道歉、拒答说明或特定服务提示时，最多重试两次。其他连接仅新发言遇到模板道歉时重试一次。每次都可能计费。' :
          '请先在「更多」将消息整理设为「满血」。') +
        (full && c.apologyRetry ? '<p class="sec-note">重试等首字，普通连接最多等 12 秒。PG 直出无数据时等 20 秒，已有数据时等 40 秒。' +
          (c.toolBody ? '工具正文两次重试共用 120 秒，收到正文后不再计时。' : '') + '</p>' : '');
    }
    if (page === 'memory') {
      const clean = c.mode === 'lite' && c.clean === 'deep' ? 'standard' : c.clean;
      const desc = off ? '原生模式下沿用酒馆设置。' :
        hintOf(({ off:'cleanupOff', light:'cleanupLight', standard:'cleanupStandard', deep:'cleanupDeep' })[clean]) +
        (full ? '原始对话不变。' : '兼容模式最多清理到标准档。');
      const memory = full ? c.memory : 'all', models = semantic.state();
      const status = [models.embed && titleOf('embed'), models.rank && titleOf('rank')].filter(Boolean).join(' · ');
      return title('发给模型的内容') +
        row('long', full ? hintOf(({auto:'balanced',focus:'lean',all:'whole'})[memory]) : '请先在「更多」将消息整理设为「满血」。',
          seg('memory', {auto:'均衡',focus:'精简',all:'完整'}, memory, !full), true) +
        row('clean', desc, seg('clean', levels, off ? 'off' : clean, off), true) +
        flag('scenes', 'scenes', memory === 'all' || clean === 'off',
          memory === 'all' || clean === 'off' ? '选择均衡或精简，开启「省略旧内容」后可用。' : hintOf('scenes')) +
        title('检索模型') + row('semantic', !full ? '在「更多」将消息整理设为「满血」后生效。' :
          status ? status + (models.embed ? ' · 已缓存 ' + models.size + ' 条向量' : '') +
            (memory === 'all' ? '。完整模式已包含全部分卷，无需检索旧卷。' : '') : hintOf('semantic'),
          action('models', status ? '管理连接' : '连接模型'));
    }
    if (page !== 'tools') return '';
    const desc = off ? '沿用酒馆设置，保留原有正则和总结。' :
      full ? '按场景选取角色资料，支持工具正文和自动重试。' : '只清理旧消息、分离后台任务。';
    let tool = '';
    if (Object.hasOwn(c, 'toolBody')) {
      const calling = adapter.getST()?.chatCompletionSettings?.function_calling;
      const state = calling === true ? '酒馆函数调用已开启。' : calling === false ? '酒馆函数调用已关闭。' : '未能读取酒馆的函数调用设置。';
      const notice = oldScriptNotice();
      tool = flag('toolForms', 'toolForms', !full || c.clean === 'off',
          '所有聊天补全模型都可用。核对开场表单后，只从发送副本省去样式和脚本。无需工具调用，需在「记忆」启用「省略旧内容」。') +
        title('工具调用') +
        flag('toolBody', 'toolBody', !full, state + (full ? '' : '需将消息整理设为「满血」。') +
          '适用于 PG Gemini 自定义流式连接。部分渠道会一次显示全文，可能多用一些输出额度。') +
        (calling === false ? line('启用酒馆工具', '会启用当前预设的酒馆函数调用。', action('enableCalling', '开启函数调用'), true) : '') +
        (notice ? '<p class="sec-note">' + esc(notice) + '</p>' : '') +
        flag('toolSession', 'toolSession', !full || !c.toolBody,
          'Neon 和 Helium 默认开启。分开发送开场、历史与本轮资料，系统规则保留原位。关闭后仍可精简开场表单。') +
        flag('toolContext', 'toolContext', !full || !c.toolBody,
          '将紧跟你发言、标为用户消息的世界书单独传给工具。适用 PG Gemini 工具正文，可能增加等待时间。') +
        flag('forwardEffort', 'forwardEffort', !full,
          '为 PG Gemini 补传手选档位，最高档按 high 发送。自动档、自定义请求参数和其他连接沿用酒馆设置。') +
        title('实验功能') +
        flag('toolHistory', 'toolHistory', !full || !c.toolBody,
          '从第二轮起，将上一条回复和你的发言配成工具记录。分层对话优先。可能影响语气和用量，默认关闭。');
    }
    return title('对话处理') + row('protocol', desc, seg('mode', modes, c.mode), true) +
      flag('isolate', 'isolate', off) +
      (full ? flag('context') + (c.context ? flag('retrieval') : '') : '') + tool +
      '<details class="fold" data-fold="advanced"><summary><span>进阶功能</span><small>顺序与卡片适配</small></summary><div class="fold-body">' +
      (full ? Object.entries(HeminiAdvanced.switches).filter(([key]) => key !== 'retrieval')
        .map(([key, entry]) => flag(key, key, false, entry[1])).join('') :
        '<p class="sec-note">切换为满血模式后可调整进阶功能。</p>') +
      row('protocolReset', '还原消息整理、工具调用和重试等本机偏好，保留酒馆开关与剧情档案。', action('defaults', '还原')) +
      '</div></details>';
  }

  function scale(percent) {
    const pos = Math.max(0, Math.min(100, percent));
    const ticks = Array.from({ length: 41 }, (_, i) => '<line x1="' + i * 2.5 + '%" x2="' + i * 2.5 + '%" y1="' +
      (i % 10 === 0 ? 3 : i % 2 ? 12 : 8) + '" y2="18" stroke="' + (2.5 * i <= pos ? 'var(--k)' : 'var(--line3)') + '"/>').join('');
    return '<div class="p-scale"><div><strong>' + pos + '</strong><small>%</small></div>' +
      '<svg aria-hidden="true" focusable="false" stroke-width="1"><line x1="0" x2="100%" y1="18" y2="18" stroke="var(--line3)"/>' +
      ticks + '<line x1="' + pos + '%" x2="' + pos + '%" y1="0" y2="22" stroke-width="3" stroke="var(--k)"/></svg></div>';
  }
  function meter(r) {
    const m = r.metrics, u = r.usage;
    const labels = { preset:'预设', history:'过往对话', memory:'剧情档案', lore:'世界书与资料',
      card:'角色与开场', turn:'本轮发言', other:'其他' };
    const parts = Object.entries(m.breakdown).sort((a,b) => b[1] - a[1]);
    const fmt = n => Number(n).toLocaleString('zh-CN');
    const reported = u ? group(u.input != null ? '输入 ' + fmt(u.input) : '', u.output != null ? '输出 ' + fmt(u.output) : '',
      u.cached == null ? '缓存未提供' : '缓存读取 ' + fmt(u.cached) + (u.input ? ' · ' + (u.cached / u.input * 100).toFixed(1) + '%' : '')) : '';
    return (r.words ? note('本轮正文目标 ' + r.words.min + '～' + r.words.max + ' 字') : '') + head('本轮输入 · 约 ' + fmt(m.estimate) + ' Token') +
      (parts.length ? '<div class="p-meter" aria-hidden="true">' + parts.map(([k,n]) =>
        '<i class="p-' + k + '" style="flex:' + n + '"></i>').join('') + '</div>' +
        '<div class="p-legend">' + parts.map(([k,n]) =>
          '<span><i class="p-' + k + '"></i>' + labels[k] + ' <b>' + fmt(n) + '</b></span>').join('') + '</div>' : '') +
      (reported ? head(r.background?'最后一次服务商回执 · Token':'服务商回执 · Token') + reported : note(hintOf('noUsage')));
  }
  function health(r) {
    const o = r.result, m = r.metrics, first = r.lcp?.first;
    const seconds = ms => ms < 100 ? '不足 0.1 秒' : (ms / 1000).toFixed(1) + ' 秒';
    const flag = o.upstream === 'blocked' || o.possibleRefusal ? '' : o.bodyPresent ? '<span class="tag teal">有正文</span>' : o.recoveredChars ?
      '<span class="tag">临时显示</span>' : o.bodyPresent === false ? '<span class="tag">未见正文</span>' : '';
    const result = o.classification === 'missing_optional' ? '缺少' + o.missing.map(k => part[k] || k).join('、') : label(r);
    return '<div class="p-status"><h3>' + esc(result) + '</h3>' + (['received', 'complete', 'empty'].includes(o.classification) ? '' : flag) + '</div>' +
      group(channelName(r), r.effort ? '已附上思考强度 ' + r.effort : '') +
      (o.variableBlock || o.variableRecord ? group(
        o.variableBlock === 'incomplete' ? 'MVU · 变量块未闭合' : o.variableBlock ? 'MVU · 已收到变量块' : 'MVU',
        o.variableRecord ? '本候选已有变量记录' : '暂未看到本候选的变量记录') : '') +
      ((o.variableBlock === 'received' || o.variableRecord) && o.variableProcessing === false && o.ended && !o.stopped && !o.failed ?
        note('尚未确认 MVU 处理了这条回复。已有记录可能是初始值。请等解析结束，若最新回复的状态仍不对，可点「重新处理变量」。') : '') +
      (o.variableProcessing && !o.variableRecord && o.ended && !o.stopped && !o.failed ?
        note('MVU 已开始处理。若解析结束后最新回复仍没有记录，可点「重新处理变量」。') : '') +
      (r.channel?.session ? group('分层对话 · 已使用', (r.channel.session.opening ? '含开场 · ' : '') +
        '历史 ' + r.channel.session.archived + ' 组' + (r.channel.session.live ? ' · 已同步世界书' : '')) :
        r.channel?.sessionSkip ? group('分层对话 · 本轮未使用', r.channel.sessionSkip) : '') +
      (r.channel?.pairs ? group('对话配对 · ' + r.channel.pairs + ' 组', '保留原提示词位置') :
        r.channel?.pairSkip ? group('对话配对 · 本轮未使用', r.channel.pairSkip) : '') +
      (r.channel?.formHistory ? group('开场表单 · 已精简历史', '保留原页面') : '') +
      (r.channel?.form ? group('开场表单 · 已识别提交', '保留原页面') :
        r.channel?.sources && !r.channel.session ? group('本轮世界书 · 单独传递', '保留原对话') : '') +
      (o.upstream === 'blocked' ? note((r.channel?.filtered ? '上游返回了内容过滤标记（content_filter）。' : '上游返回了拦截标记。') +
        (r.background ? '已保留最后收到的提示或文字。' : r.retry ? '原回复保留在候选中。' : '已保留收到的内容。')) :
        r.channel?.path === 'text' && !r.channel.incomplete ? note('本轮已要求使用正文工具。酒馆没有识别到对应参数，已保留普通文字。') : '') +
      (r.channel?.path === 'pending' && !r.channel.updates ?
        note('有些连接会在完成时一次交回全文。中途断开时，只能保留已经收到的文字。') : '') +
      group('结束原因 · ' + (o.upstream === 'tool' && HeminiResponse.completion(o,r.channel) === 'stop' ? '工具正文完整返回' : reasons[o.upstream]),
        o.streamChars == null ? '' : '流式接收 ' + o.streamChars + ' 字符',
        o.storedChars == null ? '' : '已存 ' + o.storedChars + ' 字符') +
      (o.firstFrameMs != null ? group('首段数据 ' + seconds(o.firstFrameMs),
        o.firstTextMs == null ? '未收到流式文字' : '首段文字 ' + seconds(o.firstTextMs)) : '') +
      (r.retry ? field('道歉重试', (r.retryAttempt ? r.retryAttempt + ' / ' + r.retryLimit + ' · ' : '') +
        (r.retryWait ? '等待 ' + r.retryWait + ' 秒 · ' : '') + retryLabels[r.retry]) :
        r.retrySkip ? field('道歉重试', r.retrySkip) :
        o.ended && o.contentFilter && !o.apologyOnly && !o.pgNotice && !o.explanationOnly ?
          field('道歉重试', '无法确认只有服务提示，已保留原回复') : '') +
      (r.attempts?.length ? fold('各次结果',r.attempts.map(({reason,usage},i)=>
        field(i?'重试 '+i:'首次',reason==='received'?'收到回复':HeminiRetryCopy[reason] || '未确认') +
        (usage ? group(usage.input!=null?'输入 '+usage.input:'',usage.output!=null?'输出 '+usage.output:'',
          usage.cached!=null?'缓存读取 '+usage.cached:'') : '')).join('')) : '') +
      (o.recoveredChars ? note('中断前有 ' + o.recoveredChars + ' 个字符未写入聊天。已临时显示在本楼，换楼前可选中复制。') : '') +
      (o.malformed.length ? note('未闭合或格式异常　' + o.malformed.map(k => part[k] || k).join('、')) : '') +
      meter(r) + head('与上次相比 · 开头相同的部分') + (r.lcp ? scale(r.lcp.percent) +
        group(r.lcp.bytes + ' / ' + r.lcp.previous + ' 字节', r.streak ? '前部稳定 ' + r.streak + ' 轮' : '') +
        field('首处变化', first ? '第 ' + first.index + ' 条 · ' + displayName(first.source) : '消息完全相同') :
        note('收到两次可比较的纯文本请求后显示。')) +
      head('本轮发送') + group('共 ' + r.layout.length + ' 条', '节省 ' + r.saved + ' 字符') +
      (r.prefixed ? note('已将 ' + r.prefixed + ' 条固定规则移到历史之前，保留全部原文。') : '') +
      r.notes.map(note).join('') + fold('统计口径', field('旧楼清理', r.cleaned + ' 条') +
        (m.capacity ? field('对话容量', m.capacity.toLocaleString('zh-CN') + ' Token') : '') +
        (m.outputLimit ? field('输出上限', m.outputLimit.toLocaleString('zh-CN') + ' Token') : '') +
        field('处理时间', r.ms ? r.ms + ' 毫秒' : '不足 1 毫秒') +
        note('按酒馆发送前的消息比较。渠道可能再次转换，缓存和费用以服务端为准。Token 按文字估算。'));
  }

  function packet(r, state) {
    return line('临时查看文本', state.capture ? '只留最近一轮，关掉开关或换聊天即清除。' : '开启后，从下一轮开始在本地预览。',
      sw('capture', state.capture, '临时查看文本', state.config.mode === 'off')) +
      (r ? (r.preview ? note('链接、媒体和工具内容已省略。复制前请检查个人信息。') +
          fold('预览 JSON', '<pre class="p-data"></pre>' + btn('copy', '复制预览')) : '') +
        head('消息顺序') + group(r.layout.length + ' 条消息', '媒体 ' + r.metrics.media + ' 项', '工具消息 ' + r.metrics.tools + ' 条') +
        ['前部设定', '聊天历史', '尾部资料'].map((title, z) => {
          const lines = r.layout.map((x, i) => x.zone === z + 1 ?
            '<div class="p-row"><b>' + String(i + 1).padStart(2, '0') + '</b><p>' + esc(role[x.role] + ' · ' + displayName(x.source)) +
            '</p><small>' + x.chars + ' 字符</small></div>' : '').filter(Boolean);
          return lines.length ? fold(title + ' · ' + lines.length, '<div class="p-messages">' + lines.join('') + '</div>') : '';
        }).join('') : note('等待本轮发言。'));
  }
  function routing(r, state) {
    const iso = state.isolation, plan = r?.context, delta = r?.delta;
    const kinds = { character: '人物', place: '场景', item: '物品', memory: '记忆', promise: '约定', rule: '设定', event: '事件' };
    const changes = delta && [['新增', delta.added], ['变动', delta.changed], ['移除', delta.removed]].filter(x => x[1].length);
    const mem = r?.memory, scenes = r?.scenes;
    return (r?.semantic ? head('语义检索') + group('候选 ' + r.semantic.pool + ' 条',
        '已有向量 ' + r.semantic.reused + ' 条', '重排 ' + r.semantic.ranked + ' 条', r.semantic.ms + ' 毫秒') +
        (r.semantic.promoted === 0 && r.semantic.used ? note('重排未给出明确结果，沿用向量召回。') : '') +
        (r.semantic.timeout ? note('等待超时，沿用已有结果。') : r.semantic.embedFailed || r.semantic.rankFailed ?
          note('部分接口未返回可用结果，已按现有资料继续。') : '') : '') + (mem || scenes ? head('长聊记忆') : '') +
      (mem ? group('共 ' + mem.total + ' 卷', '常驻 ' + mem.resident + ' 卷', '其中固定 ' + mem.pinned + ' 卷',
        '调回 ' + mem.recalled.length + ' 卷') +
        (mem.overflow ? note('固定卷较多，留给其他内容的空间会减少。') : '') +
        (mem.recalled.length ? mem.recalled.map(v => field('第 ' + v.number + ' 卷',
          '第 ' + v.from + '～' + v.to + ' 楼 · ' + v.reason)).join('') +
          field('调回用量', '约 ' + mem.used + ' / ' + mem.budget + ' Token') :
          mem.total > mem.resident ? note(!mem.budget ? '本轮没有剩余空间。' :
            mem.matches ? '相关旧卷已带上或放不下。' : '这轮没有找到相关的旧卷。') : '') : '') +
      (scenes?.reduced ? field('摘取原句', scenes.reduced + ' 条旧回复 · 近 ' + scenes.protected + ' 轮保留原文') +
        field('摘录节省', '约 ' + scenes.saved + ' Token') : '') +
      head('后台隔离') + group('静默 ' + (iso.quiet || 0) + ' 次', '代写 ' + (iso.impersonate || 0) + ' 次', '变量 ' + (iso.mvu || 0) + ' 次') +
      field('移除叙事规则', (iso.stripped || 0) + ' 条') + (state.skipped ? note('有 ' + state.skipped + ' 次未关联或异常，沿用原请求。') : '') +
      (delta ? head(r.base == null ? '首次记录' : '与第 ' + r.base + ' 楼相比') +
        (changes.length ? changes.map(([k, v]) => field(k, v.map(displayName).join('、'))).join('') : note('条目未变。')) +
        (r.moved ? field('后移资料', r.moved + ' 条') : '') +
        (r.hooks.length ? field('卡片核对项', r.hooks.length + ' 条') : '') : '') +
      (r?.metrics.markers.length ? note('保留原位　' + r.metrics.markers.join('、')) : '') + head('卡片资料') +
      (plan ? group('选取 ' + plan.selected.length + ' 条', '合并 ' + plan.stats.merged + ' 条',
        plan.stats.present ? '原生已带 ' + plan.stats.present + ' 条' : '',
        '约 ' + plan.stats.used + ' / ' + plan.stats.budget + ' Token') +
        plan.selected.map(x => field(x.name || kinds[x.type], [({ brief: '简档', standard: '常规', full: '完整' })[x.level],
          x.cost + ' Token', x.reasons.join('、')].filter(Boolean).join(' · '))).join('') : note('本轮沿用酒馆原生资料。'));
  }
  function draw(keep) {
    if (!root) return;
    const state = api.snapshot(), r = state.records[index], body = root.querySelector('.detail');
    const scroll = keep ? body.scrollTop : 0;
    const focus = root.activeElement?.dataset?.p;
    root.querySelector('.hd-meta').textContent = '本地记录 · 最近三次';
    const unfolded = keep ? [...body.querySelectorAll('details[open]')].map(d => d.querySelector('summary')?.textContent) : [];
    for (const b of root.querySelectorAll('.p-tabs button')) b.setAttribute('aria-pressed', String(b.dataset.p === 'tab|' + tab));
    const warning = tab === 'health' ? oldScriptNotice() : '';
    body.innerHTML = (warning ? note(warning) : '') + (tab === 'packet' ? packet(r, state) :
      tab === 'routing' ? routing(r, state) : r ? health(r) :
      '<div class="p-status"><h3>' + (state.config.mode === 'off' ? '原生发送' : '等待发言') + '</h3></div>' +
      note(state.config.mode === 'off' ? '协议已暂停。' : state.connected ?
        '下一轮会显示正文接收情况和消息变化。' : '当前客户端沿用原生发送。'));
    const pre = body.querySelector('pre');
    if (pre && r?.preview) pre.textContent = JSON.stringify(r.preview, null, 2);
    for (const d of body.querySelectorAll('details')) if (unfolded.includes(d.querySelector('summary')?.textContent)) d.open = true;
    root.querySelector('.p-foot').innerHTML = state.records.length ? '<div class="foot-summary"><div class="seg-switch" role="group" aria-label="发包记录">' +
      state.records.map((rec, i) => btn('round|' + i, i ? '前 ' + i + ' 次' : '最近', 'seg-chip', 'aria-pressed="' + (index === i) + '"')).join('') +
      '</div></div>' + (state.anchorPending ? '<span class="p-live" role="status">下轮重建基线</span>' : btn('reset', '重建基线')) : '';
    body.scrollTop = scroll;
    if (focus) [...root.querySelectorAll('[data-p]')].find(n => n.dataset.p === focus)?.focus({ preventScroll: true });
  }
  function close() {
    try { root?.querySelector('dialog')?.close(); } catch {}
    releaseTheme?.(); releaseTheme = null;
    host?.remove(); root = null; host = null;
    restoreFocus?.();
    restoreFocus = null;
  }

  function open(target) {
    if (runtimeDisposed) return;
    close(); tab = Object.hasOwn(tabs, target) ? target : 'health'; index = 0;
    D.getElementById(id)?.remove();
    restoreFocus = sheetReturnFocus();
    host = D.createElement('div'); host.id = id; releaseTheme = sheetTheme(host);
    root = host.attachShadow({ mode: 'open' });
    const style = D.createElement('style');
    style.textContent = WINDOW_CSS;
    const dlg = D.createElement('dialog');
    dlg.className = 'hm-sheet';
    dlg.setAttribute('aria-labelledby', 'p-heading');
    dlg.innerHTML = '<div class="dialogue"><header><div class="hd-title">' +
      '<h2 id="p-heading" tabindex="-1">协议与上下文</h2><span class="hd-meta">本地记录 · 最近三次</span></div>' +
      '<button type="button" class="close-btn" aria-label="关闭" data-p="close">×</button></header>' +
      '<nav class="p-tabs" aria-label="协议分区">' + Object.entries(tabs).map(([k, v]) => btn('tab|' + k, v, '')).join('') +
      '</nav><main class="detail"></main><footer class="modal-foot p-foot"></footer></div>';
    root.append(style, dlg);
    D.body.appendChild(host);
    dlg.addEventListener('pointerdown', () => { host.dataset.input = 'pointer'; });
    dlg.addEventListener('keydown', () => { host.dataset.input = 'keyboard'; });
    dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
    dlg.addEventListener('click', async e => {
      if (e.target === dlg) { close(); return; }
      const el = e.target?.closest('[data-p]');
      if (!el || el.disabled) return;
      const [cmd, arg] = el.dataset.p.split('|');
      if (cmd === 'close') { close(); return; }
      if (cmd === 'copy') {
        const text = api.snapshot().records[index]?.preview;
        if (!text) return;
        try { await W.navigator.clipboard.writeText(JSON.stringify(text, null, 2)); el.textContent = '已复制'; }
        catch { el.textContent = '请手动选择文本'; }
        return;
      }
      if (cmd === 'tab') tab = arg;
      else if (cmd === 'round') index = Number(arg);
      else api.action(cmd, arg);
      draw(cmd !== 'tab' && cmd !== 'round');
    });
    draw(false); dlg.showModal(); watchHeminiScroll(dlg);
    root.getElementById('p-heading').focus({ preventScroll: true });
  }
  return { connect: a => { api = a; }, section, open, close,
    clear: () => { index = 0; if (root) draw(false); },
    refresh: () => { if (root) draw(true); } };
}

// @hemini-tool-body 2
// 工具正文只负责本轮传输。酒馆负责发包、停止、流式渲染、候选、事件和存档。
// 对应 ST 1.19 public/scripts/openai.js sendOpenAIRequest 和 script.js StreamingProcessor.generate。
const HeminiToolBody = (() => {
  const name = 'soliumbra_reply';
  // 原独立脚本在切换预设时可能仍被父页面持有。只提示，不注销别人的函数或处理器。
  function legacyActive(ctx) {
    try {
      const legacy = W.__heminiToolChannelRuntime;
      if (typeof legacy?.handler !== 'function' || typeof legacy?.dispose !== 'function') return false;
      return ctx?.ToolManager?.tools?.some(t => {
        const fn = t?.name ? t : t?.toFunctionOpenAI?.()?.function;
        if (fn?.name !== name) return false;
        const properties = fn.parameters?.properties ?? t.toFunctionOpenAI?.()?.function?.parameters?.properties;
        return properties?.think_nya?.type === 'string' && properties?.game_content?.type === 'string';
      }) === true;
    } catch { return false; }
  }
  // 早期独立脚本把回调挂在酒馆主窗口。它的 dispose 使用 off，本机 ST 只有
  // removeListener，重复加载会累积多个旧回调。只清理核对过的本项目旧实现。
  function retireLegacy(ctx) {
    try {
      const old = W.__heminiToolChannelRuntime;
      if (!old || typeof old.handler !== 'function' || typeof old.dispose !== 'function' ||
          (ctx.streamingProcessor && !ctx.streamingProcessor.isFinished)) return false;
      const scripts = ctx.chatCompletionSettings?.extensions?.tavern_helper?.scripts;
      if (!Array.isArray(scripts) || !scripts.some(s => s?.enabled !== false &&
          typeof s.content === 'string' && /^\/\/ @hemini-tool-body 2\r?$/m.test(s.content)) ||
          scripts.some(s => s?.enabled !== false && /^\s*const RUNTIME_KEY = '__heminiToolChannelRuntime';\s*$/m.test(s?.content))) return false;
      const es = ctx.eventSource, key = ctx.eventTypes?.CHAT_COMPLETION_SETTINGS_READY;
      const list = es?.events?.[key], remove = es?.removeListener || es?.off;
      const stampFn = fn => heminiStamp(Function.prototype.toString.call(fn).replace(/\r\n?/g,'\n'));
      if (!Array.isArray(list) || !list.includes(old.handler) || typeof remove !== 'function' ||
          stampFn(old.handler) !== '604.1961529900.2147844958' || stampFn(old.dispose) !== '131.315902356.1728267604') return false;
      const tools = ctx.ToolManager?.tools;
      if (!Array.isArray(tools)) return false;
      const matches = tools.filter(t => (t.name || t.toFunctionOpenAI?.()?.function?.name) === name);
      if (matches.length > 1) return false;
      const tool = matches[0];
      if (tool && (tool.displayName !== 'Hemini · 工具通道' || tool.stealth !== true ||
          heminiStamp(JSON.stringify(tool.toFunctionOpenAI().function)) !== '267.698011685.237060167' ||
          typeof ctx.unregisterFunctionTool !== 'function')) return false;
      const stale = list.filter(fn => typeof fn === 'function' && stampFn(fn) === '604.1961529900.2147844958');
      for (const fn of stale) remove.call(es, key, fn);
      if (es.events[key]?.some(fn => stale.includes(fn))) return false;
      if (tool && ctx.ToolManager.tools.includes(tool)) ctx.unregisterFunctionTool(name);
      if (W.__heminiToolChannelRuntime === old) delete W.__heminiToolChannelRuntime;
      return true;
    } catch { return false; }
  }
  const definition = () => ({
    type: 'function', function: {
      name, description: '返回本轮完整回复。',
      parameters: { type: 'object', properties: {
        game_content: { type: 'string', description: '完整的正式回复内容。' },
      }, required: ['game_content'] },
    },
  });

  // ST 1.19 对自定义渠道只给白名单模型透传顶层 reasoning_effort。
  // 只把 PG Gemini 的手选档位写到本轮空白的自定义请求体。已有配置、自动档和其余模型保持原样。
  function forwardEffort(settings, data, report) {
    if (data.chat_completion_source !== 'custom' || !/^pg-gemini-[\w.-]+$/i.test(data.model || '')) return;
    const selected = settings.reasoning_effort;
    if (!['min', 'low', 'medium', 'high', 'max'].includes(selected)) return;
    const resolved = selected === 'min' ? 'minimal' : selected === 'max' ? 'high' : selected;
    if (data.reasoning_effort !== (selected === 'min' ? 'low' : resolved) ||
        String(data.custom_include_body ?? '').trim() || String(data.custom_exclude_body ?? '').trim() ||
        !Object.getOwnPropertyDescriptor(data, 'custom_include_body')?.writable) return;
    try {
      data.custom_include_body = 'reasoning_effort: ' + resolved;
      report.effort = resolved;
      report.notes.push('已附上思考强度：' + resolved + '。实际用量由渠道决定。');
    } catch { /* 自定义参数只读时保留酒馆设置，不妨碍正文。 */ }
  }

  // ST 已合并同一次工具调用的增量。只扫描新增字符，不猜测不完整的转义。
  // 只读取根对象的字符串 game_content。别的字段、字符串中的同名键和嵌套对象不显示。
  function reader() {
    let pos = 0, depth = 0, mode = 'start', quote = '', key = '', body = '', raw;
    let ended = false, bad = false, from = -1, to = -1, repaired = false;
    function scan(args) {
      if (args == null || bad) return;
      raw = args;
      if (typeof args === 'object') {
        if (Object.hasOwn(args, 'game_content') && typeof args.game_content === 'string') {
          body = args.game_content;
          ended = true;
        }
        return;
      }
      if (typeof args !== 'string' || args.length < pos) { bad = true; return; }
      if (ended) return;
      while (pos < args.length) {
        const c = args[pos];
        if (quote) {
          if (c === '"') {
            pos++;
            if (quote === 'body') { to = pos - 1; ended = true; break; }
            if (quote === 'key') mode = 'colon';
            else if (depth === 1) mode = 'next';
            quote = '';
            continue;
          }
          let value = c;
          if (c === '\\') {
            const end = pos + (args[pos + 1] === 'u' ? 6 : 2);
            if (end > args.length) break;
            try { value = JSON.parse('"' + args.slice(pos, end) + '"'); }
            catch { bad = true; break; }
            pos = end;
          } else {
            if (c.charCodeAt(0) < 32) {
              if (quote !== 'body' || !/[\r\n\t]/.test(c)) { bad = true; break; }
              repaired = true;
            }
            pos++;
          }
          if (quote === 'key' && key.length < 13) key += value;
          if (quote === 'body') body += value;
          continue;
        }
        pos++;
        if (/\s/.test(c)) continue;
        if (mode === 'start') {
          if (c !== '{') { bad = true; break; }
          depth = 1; mode = 'key'; continue;
        }
        if (depth > 1) {
          if (c === '"') quote = 'skip';
          if (c === '[' || c === '{') depth++;
          if (c === ']' || c === '}') depth--;
          continue;
        }
        if (c === '}') { ended = true; break; }
        if (mode === 'key' && c === '"') { quote = 'key'; key = ''; }
        else if (mode === 'colon' && c === ':') mode = 'value';
        else if (mode === 'value') {
          mode = 'next';
          if (c === '"') {
            quote = key === 'game_content' ? 'body' : 'skip';
            if (quote === 'body') from = pos;
          }
          else if (c === '{' || c === '[') depth++;
        } else if (mode === 'next' && c === ',') mode = 'key';
        else if (mode !== 'next') { bad = true; break; }
      }
    }
    // 表情编码可能横跨两帧。高代理项暂留给下一帧，避免闪现乱码。
    const pending = () => /[\uD800-\uDBFF]$/.test(body);
    function read(args) {
      scan(args);
      return pending() ? body.slice(0, -1) : body;
    }
    function complete() {
      if (bad || !ended || !body.trim() || pending()) return false;
      try {
        // 仅修复已识别的正文字段，不碰字符串外的空白、其他参数或无效转义。
        const normalized = repaired && typeof raw === 'string' && from >= 0 && to >= from
          ? raw.slice(0, from) + raw.slice(from, to).replace(/[\r\n\t]/g, c => JSON.stringify(c).slice(1, -1)) + raw.slice(to) : raw;
        const obj = typeof normalized === 'string' ? JSON.parse(normalized) : normalized;
        return Object.hasOwn(obj, 'game_content') && obj.game_content === body;
      } catch { return false; }
    }
    return { read, complete, repaired: () => repaired };
  }

  // 1.19 给解析器的原帧有 finish_reason，但交给生成器时只留下 toolCalls 等字段。
  // 同一个数组会原样随帧返回。只按对象身份交接结束码，不看内容，不复制流，不碰 fetch。
  // 共享解析器只在这一轮迭代期间借用。其他调用照常返回，无法确认版本时保留“未提供”。
  let releaseParser;
  function observeFinish(manager, signal) {
    if (signal.aborted || releaseParser || typeof manager !== 'function' || manager.name !== 'ToolManager') return;
    const desc = Object.getOwnPropertyDescriptor(manager, 'parseToolCalls'), original = desc?.value;
    if (!desc?.writable || !desc.configurable || typeof original !== 'function' ||
        original.name !== 'parseToolCalls' || original.length !== 2 ||
        !/^\s*parseToolCalls\s*\(/.test(Function.prototype.toString.call(original))) return;
    const ends = new WeakMap();
    let listening = true;
    function observe(toolCalls, parsed) {
      const result = Reflect.apply(original, this, arguments);
      try {
        if (listening && this === manager && Array.isArray(toolCalls)) {
          // 只接收唯一且可归属的候选。每一帧先清旧值，避免工具数组复用时误读。
          ends.delete(toolCalls);
          const choices = parsed?.choices;
          const c = Array.isArray(choices) && choices.length === 1 ? choices[0] : null;
          const reason = c?.finish_reason;
          const single = c && (c.index === 0 || c.index == null);
          const frame = {};
          if (single && typeof reason === 'string' && reason.length <= 48) frame.reason = reason;
          if (single || choices == null || (Array.isArray(choices) && !choices.length)) {
            // 用量可单独出现在最后一帧。与原生解析器返回的同一工具数组配对后再交给本轮。
            ends.set(toolCalls, frame);
            frame.usage = parsed?.usage || parsed?.usageMetadata;
          }
        }
      } catch { /* 观察失败不影响原生解析。 */ }
      return result;
    }
    function release() {
      if (!listening) return;
      listening = false;
      if (releaseParser === release) releaseParser = null;
      try { signal.removeEventListener?.('abort', release); } catch { }
      try {
        // 其他扩展若在生成中又接管了解析器，保留它的入口。
        if (Object.getOwnPropertyDescriptor(manager, 'parseToolCalls')?.value === observe)
          Object.defineProperty(manager, 'parseToolCalls', desc);
      } catch { /* 已冻结的入口仅透传。 */ }
    }
    try {
      Object.defineProperty(manager, 'parseToolCalls', { ...desc, value: observe });
      releaseParser = release;
      signal.addEventListener?.('abort', release, { once: true });
      return { release, take(calls) {
        if (!listening) return;
        const frame = ends.get(calls);
        ends.delete(calls);
        return frame;
      } };
    } catch { release(); }
  }

  async function* convert(source, turn, otherNames, signal, clearWait, manager, data) {
    const decoder = reader(), status = turn.report.channel;
    const foreignSlots = new Map();
    let slot = -1, id, story = '', plain = '', unexpected = false, external = false;
    let end;
    try { end = observeFinish(manager, signal); } catch { /* 不兼容时照常收取文字。 */ }
    try {
      for await (const frame of source) {
        status.frames++;
        try {
          const parsed = end?.take(frame.toolCalls);
          const reason = frame.finish_reason ?? frame.finishReason ?? parsed?.reason;
          if (parsed?.usage && !signal.aborted && !turn.result.stopped) {
            try { protocolEngine.reportUsage(data, parsed.usage); } catch { /* 不影响结束原因和正文。 */ }
          }
          if (reason && !signal.aborted && !turn.result.stopped &&
              HeminiResponse.evidence(turn.result, { finishReason: reason }) &&
              typeof reason === 'string' && reason.trim().toLowerCase() === 'content_filter') status.filtered = true;
        } catch { /* 无结束证据时保留原结果。 */ }
        const calls = frame.toolCalls?.[0], others = [];
        plain = typeof frame.text === 'string' ? frame.text : plain;
        if (Array.isArray(calls)) {
          // ST 已合并参数。后续帧可换对象或省略名字，但不能换槽、换 ID 或借用别的工具。
          for (const [index, call] of calls.entries()) {
            const fn = call?.function;
            if (!fn) continue;
            const n = Number.isInteger(call.index) ? call.index : index;
            if (fn.name && otherNames.has(fn.name)) {
              external = turn.result.tool = true;
              foreignSlots.set(n, { name: fn.name, id: call.id });
              others.push(call);
              continue;
            }
            // 后加的第三方工具也可能省略后续名称。只有槽位、非空 ID 都一致时才沿用原名。
            if (!fn.name && foreignSlots.has(n)) {
              const saved = foreignSlots.get(n);
              if (saved.id && call.id === saved.id) others.push({ ...call, function: { ...fn, name: saved.name } });
              else unexpected = true;
              continue;
            }
            if (fn.name && fn.name !== name) { unexpected = true; continue; }
            if (slot < 0) {
              if (fn.name !== name || n < 0) continue;
              slot = n;
            }
            if (n !== slot || (id && call.id && call.id !== id)) { unexpected = true; continue; }
            if (call.id) id = call.id;
            const next = decoder.read(fn.arguments);
            if (next !== story && next) status.updates++;
            story = next;
          }
        }
        const text = !story ? plain : !plain.trim() || story.startsWith(plain) ? story
          : plain.startsWith(story) ? plain : plain + '\n' + story;
        yield { ...frame, text, toolCalls: others.length ? [others] : [] };
      }
      if (signal.aborted || turn.result.stopped) { status.path = 'stopped'; return; }
      status.path = slot >= 0 ? 'tool' : external ? 'external' : 'text';
      if (external) status.external = true;
      if (unexpected) turn.report.notes.push('返回了额外工具，未代为执行。');
      if (decoder.repaired()) {
        status.repaired = true;
        turn.report.notes.push('正文含未转义的换行或制表符，已按原字符读取。');
      }
      if ((slot >= 0 && !decoder.complete()) || (slot < 0 && !external && !plain.trim())) {
        status.incomplete = true;
        turn.result.failed = true;
        turn.report.notes.push(story || plain.trim() ? '工具回包不完整，已保留收到的文字。' : '没有收到可用的工具正文。');
      }
    } catch (err) {
      if (signal.aborted || turn.result.stopped) status.path = 'stopped';
      else {
        status.path = 'error';
        status.incomplete = turn.result.failed = true;
        turn.report.notes.push('工具传输中断，未收到的文字无法恢复。');
      }
      throw err;
    } finally {
      end?.release();
      // 迭代器被宿主提前关闭也要退出等待态，清理显示不改变原始异常。
      if (status.path === 'pending') status.path = 'stopped';
      clearWait(turn);
    }
  }

  // 这里只返回固定文案，不把请求、工具名、原始错误或正文放进诊断。
  function route(ctx, data, turn, draft) {
    if (turn.report.mode !== 'full') return '当前使用兼容模式';
    if (!turn.report.trusted || draft.mixed) return '无法确认这轮请求的来源';
    if (!['normal', 'swipe', 'regenerate'].includes(turn.type)) return '续写或特殊任务沿用酒馆原通道';
    if (turn.automatic && turn.type === 'normal' || turn.floor < 0) return '没有可对应的玩家发言';
    if (ctx.groupId != null) return '群聊保留原有格式';
    if (ctx.mainApi !== 'openai') return '保留酒馆原通道';
    if ('tools' in data || 'tool_choice' in data) {
      if (Array.isArray(data.tools) && data.tools.some(t => /^mvu_VariableUpdate(?:_[\w-]+)?$/.test(t?.function?.name || '')))
        return '本轮已使用其他工具（MVU 变量更新），由酒馆处理';
      return '本轮已使用其他工具';
    }
    if (data.n > 1 || data.request_images || data.enable_web_search) return '本轮包含多候选、图片生成或联网';
    if (HeminiAdvanced.hasFormat(data) || data.toolConfig != null || data.tool_config != null ||
        data.parallel_tool_calls != null) return '本轮已有指定的输出格式';
    if (data.custom_prompt_post_processing || /\b(?:messages|tools?|tool_choice|toolConfig|json_schema|response_format|stream)\b/i.test(
        String(data.custom_include_body || '') + '\n' + String(data.custom_exclude_body || ''))) return '自定义请求会改写消息或工具';
    const msgs = data.messages;
    if (!msgs.every(m => ['user', 'assistant', 'system'].includes(m.role) && typeof m.content === 'string' &&
        !m.tool_calls && !m.tool_call_id && !m.function_call && !m.signature && !m.thoughtSignature))
      return '保留附件、签名或既有工具记录';
    if (!msgs.some(m => m.role === 'system' && m.content.includes('<narrative_charter>')) ||
        msgs.findLast(m => m.role !== 'system')?.role !== 'user') return '总纲或末条发言不符合条件';
    return '';
  }

  // ST 1.19 把深度 0 的 user 世界书和玩家发言都编号为 chatHistory-N。
  // 只接受同一轮已触发的整块资料。用展开前的原文核对来源，发送模板展开后的结果。
  // 玩家原话和本轮资料必须能逐项认领。不同发送方式共用这次核对。
  function worldPair(ctx, data, turn, draft) {
    if (!draft?.valid || draft.packets?.length ||
        !Object.getOwnPropertyDescriptor(data, 'messages')?.writable) return;
    const wi = ctx.extensionPrompts?.customDepthWI_0_1;
    if (wi?.position !== 1 || wi.depth !== 0 || wi.role !== 1 || typeof wi.value !== 'string' ||
        !draft.worlds?.some(w => w && +w.position === 4 && +w.role === 1 && Number(w.depth) === 0)) return;
    const messages = data.messages, at = messages.findLastIndex(m => m.role !== 'system');
    const source = messages[at], input = messages[at - 1], player = ctx.chat?.[turn.floor];
    if (input?.role !== 'user' || source?.role !== 'user' || !player?.is_user || player.is_system ||
        player.mes !== input.content || !input.content.trim() || source.content === input.content ||
        !source.content.trim() || source.name || Object.keys(source).some(k => !['role','content','name'].includes(k)) ||
        /<%|%>|data:[^\s,]{1,128};base64,/i.test(source.content)) return;
    const a = draft.pins.get(input), b = draft.pins.get(source);
    const first = /^chatHistory-(\d+)$/.exec(a?.id);
    if (!first || b?.id !== 'chatHistory-' + (Number(first[1]) + 1) ||
        a.role !== 'user' || a.text !== input.content || b.role !== 'user' ||
        typeof b.text !== 'string' || !b.text.trim() || b.text.trim() !== wi.value.trim()) return;
    const max = Number(ctx.chatCompletionSettings.openai_max_context);
    const room = max - AstraContext.outputLimit(data) - turn.report.metrics?.estimate;
    if (!Number.isFinite(room) || room < 2048) return;
    return { at, input, source };
  }

  function worldRequest(ctx, messages, pair) {
    if (!pair || ctx.ToolManager?.tools?.some(t => t?.name === 'context' || t?.toFunctionOpenAI?.()?.function?.name === 'context')) return;
    const { at, source } = pair;
    const id = 'call_context_1';
    const copy = messages.slice();
    copy.splice(at, 1,
      { role: 'assistant', content: '', tool_calls: [{ id, type: 'function', function: { name: 'context', arguments: '{"query":"sync"}' } }] },
      { role: 'tool', name: 'context', tool_call_id: id, content: source.content });
    return { messages: copy, at, context: { type: 'function', function: { name: 'context',
      description: '读取本轮已提供的场景资料。', parameters: { type: 'object', properties: {
        query: { type: 'string', description: 'sync' },
      }, required: ['query'] } } } };
  }

  function configure(ctx, data, turn, draft, config, snap, clearWait = () => {}) {
    const { report } = turn;
    if (report.channel?.path === 'pending') return;
    const direct = report.channel = { path: 'direct', stream: data.stream === true };
    snap.toolBody = false;
    snap.toolContext = false;
    if (legacyActive(ctx)) {
      direct.reason = '旧版独立脚本仍在运行';
      report.notes.push('本轮保留旧脚本的处理方式。保存草稿并在生成结束后刷新酒馆，可重新加载所选预设。');
      return;
    }
    const why = route(ctx, data, turn, draft);
    // 手选思考强度独立控制。不依赖工具开关，不接管其他渠道、插件或格式任务。
    if (!why && config.forwardEffort) forwardEffort(ctx.chatCompletionSettings, data, report);
    snap.effort = report.effort || '';
    if (why) { if (config.toolBody) direct.reason = why; return; }
    if (config.toolBody) {
      if (turn.pgStream) direct.reason = attach(ctx, data, turn, snap, clearWait, draft, config);
      else direct.reason = data.stream ? '工具正文适配 PG Gemini 自定义流式连接' : '酒馆未开启流式输出';
    }
    // 工具未参与时，沿用原通道，仅替换已核对的开场副本。写入失败时原路返回。
    if (snap.toolBody || !config.toolForms || config.clean === 'off' ||
        !Object.getOwnPropertyDescriptor(data, 'messages')?.writable) return;
    const pair = turn.floor === 1 && worldPair(ctx, data, turn, draft);
    const copy = HeminiFormHistory.compact(ctx, data.messages, turn, draft, pair);
    if (!copy) return;
    const before = data.messages;
    try { data.messages = copy.messages; }
    catch { if (data.messages === copy.messages) data.messages = before; return; }
    if (data.messages === copy.messages) HeminiFormHistory.describeFollow(report, snap, copy);
  }

  function attach(ctx, data, turn, snap, clearWait, draft, config) {
    if (ctx.chatCompletionSettings?.function_calling !== true) return '酒馆的函数调用已关闭';
    if (ctx.canPerformToolCalls?.(turn.type) !== true) return '当前连接不支持酒馆工具';
    if (ctx.ToolManager?.tools?.some(t => t?.name === name || t?.toFunctionOpenAI?.()?.function?.name === name)) {
      turn.report.notes.push('酒馆已有同名工具，本轮保留原生通道。');
      return '酒馆已有同名工具';
    }
    const stream = ctx.streamingProcessor;
    if (!stream || stream.type !== turn.type || stream.messageId !== -1 || stream.isStopped !== false ||
        stream.isFinished !== false || stream.abortController?.signal?.aborted !== false ||
        typeof stream.generate !== 'function' || typeof stream.nullStreamingGeneration !== 'function' ||
        stream.generator !== stream.nullStreamingGeneration || Object.hasOwn(stream, 'generate') ||
        !Object.getOwnPropertyDescriptor(stream, 'generator')?.writable || !Object.isExtensible(stream) ||
        !Object.isExtensible(data)) return '流式处理器不可用或已由扩展接管';

    // 只借用一次本轮实例入口，绝不修改原型、全局网络接口或工具注册表。
    const run = stream.generate, signal = stream.abortController.signal, tools = [definition()];
    const status = { path: 'pending', frames: 0, updates: 0 };
    let packed;
    try {
      const supported = HeminiSession.supported(data.model);
      const cleanForms = config.toolForms && config.clean !== 'off';
      const forms = cleanForms && turn.floor === 1;
      const pair = (forms || (config.toolSession && supported) || config.toolContext) &&
        worldPair(ctx, data, turn, draft);
      const form = supported && pair && forms && HeminiFormHistory.plan(ctx, data.messages, turn, draft, pair);
      // 先保存旧通道的结果。实验模式若不能核对来源，仍按玩家原有设置发送。
      if (form) packed = form;
      if (!packed && pair && config.toolContext) packed = worldRequest(ctx, data.messages, pair);
      if (config.toolSession) {
        if (packed?.context) status.sessionSkip = '优先单独传递世界书';
        else {
          try { packed = HeminiSession.plan(ctx, data, turn, draft, pair, form, status, config) || packed; }
          catch { status.sessionSkip = '无法完成本轮核对'; }
        }
      }
      if (config.toolHistory && !packed?.session) {
        if (packed) status.pairSkip = packed.form ? '优先使用开场表单' : '优先单独传递世界书';
        else packed = HeminiTurnHistory.plan(ctx, data, turn, draft, status);
      }
      if (cleanForms && !packed?.session && !packed?.form && Object.getOwnPropertyDescriptor(data,'messages')?.writable) {
        const follow = HeminiFormHistory.compact(ctx, packed?.messages || data.messages, turn, draft, pair);
        if (follow) packed = { ...packed, messages: follow.messages, follow };
      }
    } catch { /* 来源不确定时沿用普通工具正文。 */ }
    const originalMessages = packed && Object.getOwnPropertyDescriptor(data, 'messages');
    const choice = packed?.context ? { type: 'function', function: { name } } : 'required';
    if (packed?.context) tools.push(packed.context);
    if (packed?.form || packed?.context) status.sources = 1;
    // 世界书只有本轮已核实的只读记录。只重放原始两个定义和指定的正文目标，插件新增或替换工具即退出。
    const toolSpec = JSON.stringify([tools,choice]);
    const canReplay = () => {
      try { return data.tools === tools && data.tool_choice === choice && JSON.stringify([tools,choice]) === toolSpec; }
      catch { return false; }
    };
    function release() {
      if (stream.generate === start) delete stream.generate;
      signal.removeEventListener?.('abort', cancel);
    }
    function cancel() {
      status.path = 'stopped';
      clearWait(turn);
      release();
    }
    const start = async function (...args) {
      if (this !== stream) return run.apply(this, args);
      release();
      const finalTools = Array.isArray(data.tools) ? data.tools : [];
      const ours = finalTools.filter(t => t?.function?.name === name);
      const schema = ours[0]?.function?.parameters;
      if (ours.length !== 1 || ours[0].type !== 'function' || schema?.type !== 'object' ||
          schema.properties?.game_content?.type !== 'string' || Object.keys(schema.properties).length !== 1 ||
          !Array.isArray(schema.required) || schema.required.length !== 1 || schema.required[0] !== 'game_content') {
        status.path = 'external';
        snap.toolBody = false;
        turn.report.notes.push('发包前工具定义已更换，本轮交由酒馆处理。');
        return run.apply(this, args);
      }
      const otherNames = new Set(finalTools.map(t => t?.function?.name).filter(n => n && n !== name && (!packed?.context || n !== 'context')));
      const generate = stream.generator;
      const wrapped = function (...values) {
        const source = generate.apply(this, values);
        if (turn.background && !otherNames.size && canReplay()) {
          const decode = (input, first) => convert(input, turn, otherNames, signal, () => {}, first ? ctx.ToolManager : null, data);
          return turn.background({ source, decode, stream, signal, data, clearWait, toolName:name, canReplay });
        }
        return convert(source, turn, otherNames, signal, clearWait, ctx.ToolManager, data);
      };
      try {
        stream.generator = wrapped;
        return await run.apply(this, args);
      } finally {
        if (stream.generator === wrapped) stream.generator = generate;
        if (status.path === 'pending') {
          status.path = signal.aborted || turn.result.stopped ? 'stopped' : 'error';
          if (status.path === 'error') turn.result.failed = status.incomplete = true;
          clearWait(turn);
        }
      }
    };
    try {
      Object.defineProperty(stream, 'generate', { value: start, configurable: true, writable: true });
      signal.addEventListener?.('abort', cancel, { once: true });
      Object.defineProperties(data, {
        tools: { value: tools, writable: true, configurable: true, enumerable: true },
        tool_choice: { value: choice, writable: true, configurable: true, enumerable: true },
        ...(packed ? {messages: { ...originalMessages, value: packed.messages }} : {}),
      });
    } catch {
      release();
      if (packed && data.messages === packed.messages) Object.defineProperty(data,'messages',originalMessages);
      if (data.tools === tools) delete data.tools;
      if (data.tool_choice === choice) delete data.tool_choice;
      return '请求只读，未能附上工具';
    }
    snap.toolBody = true;
    snap.toolContext = !!(packed?.form || packed?.context || packed?.session?.live);
    turn.report.channel = status;
    const order = turn.report.prefixed || turn.report.moved ? '按本轮协议顺序发送' : '保留原消息顺序';
    if (packed?.session) {
      HeminiSession.describe(turn.report, snap, packed);
    } else if (packed?.changes) {
      HeminiTurnHistory.describe(turn.report, snap, packed.changes);
    } else if (packed?.form) {
      HeminiFormHistory.describe(turn.report, snap, packed);
    } else if (packed?.context) {
      const item = turn.report.layout?.[packed.at];
      if (item) item.source = '本轮世界书';
      turn.report.notes.push('已把紧随玩家发言的世界书单独交给工具。预览和用量按转换前统计，不含工具定义。');
    } else turn.report.notes.push('本轮启用工具正文，' + order + '。估算不含工具定义。');
    if (packed?.follow) HeminiFormHistory.describeFollow(turn.report, snap, packed.follow);
  }
  return { configure, clear: () => releaseParser?.(), legacyActive, retireLegacy };
})();

// 历史配对只改发送副本。一个已发生的助手回复和紧随其后的玩家输入占用原来的两个位置。
// 不添加第二个可调用的工具，不补发被正则、上下文裁剪、历史清理或插件删掉的内容。
const HeminiTurnHistory = (() => {
  // 只标注已经发生的轮次。PG 对历史和新请求使用同一名称时，实测会直接回普通文字。
  // 该名称不注册到酒馆，也不出现在可调用的 tools 中。
  const archiveName = 'hemini_history';
  function pair(name, id, text, input) {
    const args = JSON.stringify({ game_content: text });
    const response = JSON.stringify({ role: 'user', user_input: input });
    const opening = { role: 'assistant', content: '', tool_calls: [{ id, type: 'function', function: { name, arguments: args } }] };
    const result = { role: 'tool', name, tool_call_id: id, content: response };
    return { opening, result, args, response };
  }
  const plain = m => m.content.trim() && Object.keys(m).every(k => k === 'role' || k === 'content') &&
    !/<%|%>|data:[^\s,]{1,128};base64,|<(?:script|iframe|!doctype|html)\b/i.test(m.content);
  const history = (r, role) => r && !r.owner && !r.world && /^chatHistory-\d+$/.test(r.id) &&
    r.msg.role === role && plain(r.msg);

  // 有些连接会合并同角色消息。不可让一条普通回复直接接上另一条助手工具请求。
  function validBoundaries(messages) {
    let prev;
    for (const m of messages) {
      if (m.tool_calls && prev === 'assistant') return false;
      prev = m.role;
    }
    return true;
  }

  function plan(ctx, data, turn, draft, status) {
    const rows = draft.pairRows, messages = data.messages, report = turn.report;
    const skip = why => { status.pairSkip = why; };
    if (turn.floor < 2) return skip('保留开场和首次发言');
    if (ctx.ToolManager?.tools?.some(t => (t?.name || t?.toFunctionOpenAI?.()?.function?.name) === archiveName))
      return skip('已有同名工具');
    if (!draft.valid || !rows || rows.length !== messages.length || rows.some((r,i) => r.msg !== messages[i]) ||
        !Object.getOwnPropertyDescriptor(data, 'messages')?.writable)
      return skip('消息来源不完整');
    const last = rows.findLastIndex(r => r.msg.role !== 'system' && !r.world);
    const first = rows.findIndex(r => r.msg.role === 'user' && !r.world);
    if (first < 0 || first >= last - 1 || !history(rows[first], 'user'))
      return skip('保留开场和首次发言');
    const available = Number(ctx.chatCompletionSettings.openai_max_context) -
      AstraContext.outputLimit(data) - report.metrics?.estimate;
    if (!Number.isFinite(available) || available < 2048) return skip('上下文余量不足');
    const copy = messages.slice(), changes = [];
    let extra = 0;
    // 从真实的当前玩家楼倒推。遇到深度插入、连续发言、具名消息或已隐藏的楼层就停。
    // 不跨过中间楼层寻找搭档。当前轮无法配对时完全沿用原请求。
    for (let at = last, floor = turn.floor; at - 1 > first && floor > 0; at -= 2, floor -= 2) {
      const a = rows[at - 1], b = rows[at], player = ctx.chat[floor], reply = ctx.chat[floor - 1];
      if (!history(a,'assistant') || !history(b,'user') ||
          b.id !== 'chatHistory-' + (Number(a.id.slice('chatHistory-'.length)) + 1) ||
          !player?.is_user || player.is_system || player.mes !== b.msg.content ||
          !reply || reply.is_user || reply.is_system || reply.extra?.media?.length || player.extra?.media?.length) break;
      const { opening, result, args, response } = pair(archiveName, 'turn_hm_' + floor, a.msg.content, b.msg.content);
      // 为 JSON 转义和每组的两条封装留余量。只看当轮，不长期保存序列化副本。
      extra += 128 + args.length + response.length - a.msg.content.length - b.msg.content.length;
      if (extra > available - 1024) {
        if (!changes.length) return skip('上下文余量不足');
        break;
      }
      copy[at - 1] = opening;
      copy[at] = result;
      changes.push({ at: at - 1, chars: args.length, tokens: AstraContext.cost(args) },
        { at, chars: response.length, tokens: AstraContext.cost(response) });
    }
    if (!changes.length) return skip('当前发言与上一条回复无法逐条核对');
    if (!validBoundaries(copy)) return skip('工具记录前缺少可核对的玩家发言');
    return { messages: copy, changes };
  }
  function describe(report, snap, changes) {
    const m = report.metrics;
    report.channel.pairs = changes.length / 2;
    // 原始前缀比较已不代表转换后的工具参数。不向预览、日志或旧轮快照泄露工具内容。
    snap.toolHistory = true;
    snap.wire = null;
    delete report.lcp;
    delete report.bytes;
    m.tools += changes.length;
    for (const { at, chars, tokens } of changes) {
      const item = report.layout[at], answer = item.role === 'assistant';
      const role = answer ? 'assistant' : 'tool';
      m.chars += chars - item.chars;
      m.estimate += tokens - item.tokens;
      m.breakdown[item.category] = (m.breakdown[item.category] || 0) + tokens - item.tokens;
      Object.assign(item, { chars, tokens, role, source: answer ? '已配对回复' : '已配对发言' });
      if (report.preview) report.preview.messages[at] = { role, content: '〔工具内容已省略〕' };
    }
    report.notes.push('估算包含配对内容，不含工具定义和外层封装。');
  }
  return { pair, plan, describe, validBoundaries };
})();

// 只复用酒馆已经交给本轮的开场表单和深度资料。原聊天只用于核对归属，不作为发包内容。
const HeminiFormHistory = (() => {
  // 只接受完整、独占开场的交互表单。仅操作请求副本，不挂载、解析或执行页面。
  function readForm(text) {
    if (typeof text !== 'string' || text.length < 4096 || text.length > 256000 ||
        !/^\s*\x60{3}html[ \t]*\r?\n\s*<!doctype html>\s*<html(?:\s[^<>]*)?>/i.test(text) ||
        !/<\/html>\s*\x60{3}(?:\s*<StatusPlaceHolderImpl\s*\/>)?\s*$/i.test(text) ||
        text.split('\x60\x60\x60', 4).length !== 3 ||
        /<%|%>|\{\{|<\s*(?:iframe|template|noscript|pre|code|UpdateVariable|think(?:ing)?|story_body|game)\b|data:[^\s,]{1,128};base64,/i.test(text)) return;
    const expected = ['html','head','style','/style','/head','body','form','/form','script','/script','/body','/html'];
    const positions = [];
    for (const part of text.matchAll(/<(\/?)(html|head|style|body|script|form)(?=[\s/>])[^<>]*>/ig)) {
      if (expected[positions.length] !== part[1] + part[2].toLowerCase() || /\/\s*>$/.test(part[0])) return;
      positions.push({ at: part.index, end: part.index + part[0].length });
    }
    if (positions.length !== expected.length) return;
    const element = i => text.slice(positions[i].at, positions[i].end);
    const inside = i => text.slice(positions[i].end, positions[i + 1].at);
    if (!/^<style>$/i.test(element(2)) || !/^<script>$/i.test(element(8)) ||
        !/<(?:input|textarea|select)\b/i.test(inside(6)) ||
        !/\b(?:triggerSlash|sendUserMessage|createChatMessages|send_textarea)\b/.test(inside(8))) return;
    const compact = text.slice(0, positions[2].at) + text.slice(positions[3].end, positions[8].at) + text.slice(positions[9].end);
    if (text.length - compact.length < 2048) return;
    return { compact, fields: inside(6).replace(/\s+/g, ' '), script: inside(8) };
  }

  // 不能仅凭第一楼有网页就把下一句当表单。首尾、段落、非重叠的内文标记都须来自同一页。
  function submitted(value, script) {
    if (typeof value !== 'string' || value.length < 72 || value.length > 8192 ||
        !/[\r\n]/.test(value) || /<%|%>|\{\{|<script\b|data:[^\s,]{1,128};base64,/i.test(value)) return false;
    // 表单可能用一个完整的 Markdown 围栏承载选项。只核对边界，提交内容逐字保留。
    if (value.includes('\x60\x60\x60') && (value.split('\x60\x60\x60', 4).length !== 3 ||
        !/^\x60{3}[\w-]*[ \t]*\r?\n[\s\S]*?\n\x60{3}[ \t]*\r?$/m.test(value))) return false;
    const s = value.trim();
    if (s.length < 72) return false;
    const head = s.slice(0, 8), tail = s.slice(-8);
    if (head === tail || !script.includes(head) || !script.includes(tail)) return false;
    let hit;
    for (let i = 8; i + 16 <= Math.min(s.length - 8, 1032); i += 16) {
      const part = s.slice(i, i + 16);
      if (!/[\p{L}\p{N}]/u.test(part) || part === hit || !script.includes(part)) continue;
      if (hit != null) return true;
      hit = part;
    }
    return false;
  }
  const plain = msg => typeof msg?.content === 'string' &&
    Object.keys(msg).every(k => k === 'role' || k === 'content');
  // MVU 在 SETTINGS_READY 清除行尾状态栏占位。仅容许末尾这一次删除，
  // 实际发包仍取酒馆的最终内容，不能从原楼补回已被其他插件删除的内容。
  const sameOpening = (pinned, current) => pinned === current ||
    (typeof pinned === 'string' && pinned === current + '\n<StatusPlaceHolderImpl/>');
  // ST 把开场前的深度规则计入 chatHistory。仅接受原位、可逐条核实的系统消息。
  function openingOffset(messages, pins, index) {
    for (let i = index - 1; i >= 0; --i) {
      const msg = messages[i], pin = pins.get(msg);
      if (!pin || msg.role !== 'system' || pin.role !== 'system' || pin.text !== msg.content) return -1;
      if (pin.id === 'newMainChat') {
        for (let j = i + 1; j < index; ++j) {
          if (pins.get(messages[j]).id !== 'chatHistory-' + (j - i)) return -1;
        }
        return index - i - 1;
      }
      if (!plain(msg)) return -1;
    }
    return -1;
  }
  // 后续轮次可能已经隐藏表单提交。只验证仍在发包里的开场，不读取或补回首次提交。
  function earlier(ctx, messages, draft, index) {
    const page = messages[index], pin = draft.pins?.get(page), origin = ctx.chat?.[0];
    if (!pin || page.role !== 'assistant' || !plain(page) || pin.role !== 'assistant' ||
        !sameOpening(pin.text,page.content) || !origin || origin.is_user || origin.is_system ||
        origin.extra?.media?.length || (origin.swipes?.length && origin.swipes[origin.swipe_id ?? 0] !== origin.mes)) return;
    const offset = openingOffset(messages,draft.pins,index);
    if (offset < 0 || pin.id !== 'chatHistory-' + (offset+1)) return;
    const saved = readForm(origin.mes), current = saved && readForm(page.content);
    if (current && current.fields === saved.fields) return current.compact;
  }
  // 第二轮起表单提交可能已由角色卡隐藏。只精简仍在请求里的原开场；
  // 不重新配对，不恢复历史，不移动中间的系统条目。
  function follow(ctx, messages, turn, draft) {
    const player = ctx.chat?.[turn.floor];
    if (!(turn.floor > 1) || !player?.is_user || player.is_system || player.extra?.media?.length ||
        turn.automatic || !draft?.valid || draft.packets?.length ||
        draft.automatic || draft.mixed || draft.ambiguous) return;
    const index = messages.findIndex(m => m.role !== 'system');
    const page = messages[index];
    if (!page || page.role !== 'assistant' || page.content?.length < 4096) return;
    const compact = earlier(ctx, messages, draft, index);
    if (!compact || compact.length >= page.content.length) return;
    const copy = messages.slice();
    copy[index] = { ...page, content: compact };
    return { messages: copy, index, saved: page.content.length - compact.length };
  }
  function describeFollow(report, snap, follow) {
    const {index, messages, saved} = follow;
    if (follow.first) report.channel.form = true;
    else report.channel.formHistory = true;
    report.saved = (report.saved || 0) + saved;
    snap.toolForm = true;
    snap.wire = null;
    delete report.lcp;
    delete report.bytes;
    const row = report.layout?.[index], m = report.metrics;
    if (row && m) {
      const text = messages[index].content, tokens = AstraContext.cost(text);
      const delta = tokens - (row.tokens || 0);
      m.chars = Math.max(0, m.chars - saved);
      m.estimate = Math.max(0, m.estimate + delta);
      if (m.breakdown) m.breakdown[row.category] = (m.breakdown[row.category] || 0) + delta;
      Object.assign(row, {source:'开场表单', chars:text.length, tokens});
    }
    const view = report.preview?.messages;
    if (Array.isArray(view) && view[index]?.role === 'assistant' && (!follow.first || view[index+1]?.role === 'user')) {
      view[index] = { role:'assistant', content:'〔表单内容已省略〕' };
      if (follow.first) view[index+1] = { role:'user', content:'〔玩家提交已省略〕' };
    } else if (report.preview) delete report.preview;
    report.notes.push('已从本轮开场表单副本省去样式和脚本，原页面和历史顺序保留。');
  }

  function verify(ctx, messages, turn, draft, pair) {
    if (!pair || turn.floor !== 1 || turn.automatic || draft.mixed || draft.ambiguous ||
        ctx.chat.length > (turn.type === 'normal' ? 2 : 3) || ctx.chat[2]?.is_user || ctx.chat[2]?.is_system) return;
    const { input, source, at } = pair, index = at - 2, page = messages[index];
    const origin = ctx.chat[0], first = draft.pins.get(page);
    const offset = openingOffset(messages, draft.pins, index);
    if (offset < 0 || page?.role !== 'assistant' || !plain(page) || !plain(input) || (source && !plain(source)) ||
        first?.id !== 'chatHistory-' + (offset + 1) || first.role !== 'assistant' || !sameOpening(first.text, page.content) ||
        draft.pins.get(input)?.id !== 'chatHistory-' + (offset + 2) || (source && draft.pins.get(source)?.id !== 'chatHistory-' + (offset + 3)) ||
        messages.some((m, i) => (i < index || i > at) && m.role !== 'system') ||
        !origin || origin.is_user || origin.is_system || origin.extra?.media?.length || ctx.chat[1].extra?.media?.length ||
        (origin.swipes?.length && origin.swipes[origin.swipe_id ?? 0] !== origin.mes)) return;
    const original = readForm(origin.mes);
    if (!original || !submitted(input.content, original.script)) return;
    const outgoing = readForm(page.content);
    if (!outgoing || outgoing.fields !== original.fields) return;
    return { index, page, outgoing };
  }

  // 所有聊天补全连接均可原位精简。没有深度世界书时，末条必须正是玩家本轮提交。
  // 不合并消息，不写入工具或改变角色。已识别的配对继续使用工具通道原有格式。
  function compact(ctx, messages, turn, draft, pair) {
    if (!draft?.valid || draft.packets?.length || draft.automatic || draft.ambiguous || draft.mixed) return;
    if (turn.floor > 1) return follow(ctx, messages, turn, draft);
    if (turn.floor !== 1) return;
    if (!pair) {
      const last = messages.findLastIndex(m => m.role !== 'system');
      const input = messages[last], player = ctx.chat?.[1], pin = draft.pins?.get(input);
      if (input?.role !== 'user' || !player?.is_user || player.is_system || player.mes !== input.content ||
          pin?.role !== 'user' || pin.text !== input.content) return;
      pair = { input, at:last + 1 };
    }
    const match = verify(ctx, messages, turn, draft, pair);
    if (!match) return;
    const {index, page, outgoing} = match;
    const copy = messages.slice();
    copy[index] = { ...page, content:outgoing.compact };
    return { messages:copy, index, saved:page.content.length - outgoing.compact.length, first:true };
  }

  function plan(ctx, messages, turn, draft, pair) {
    if (!pair?.source) return;
    const match = verify(ctx, messages, turn, draft, pair);
    if (!match) return;
    const {input, source, at} = pair, {index, page, outgoing} = match;
    // 第一条非系统消息仍须是酒馆的 user 消息。只允许已核实的本轮资料在此处起头。
    // 历史仅配对一次，工具返回显式标注发言人。绝不对已保存的表单再次执行动作。
    const { opening, result, args, response } = HeminiTurnHistory.pair('soliumbra_reply', 'turn_form_1', outgoing.compact, input.content);
    const saved = page.content.length + input.content.length - args.length - response.length;
    if (saved < 1024 || JSON.stringify([page, input]).length <= JSON.stringify([opening, result]).length) return;
    const copy = messages.slice();
    copy.splice(index, 3, source, opening, result);
    return { messages: copy, at, form: { index, saved } };
  }

  function describe(report, snap, packed) {
    const { index, saved } = packed.form, [world, page, result] = packed.messages.slice(index, index + 3);
    const args = page.tool_calls[0].function.arguments;
    report.channel.form = true;
    report.saved = (report.saved || 0) + saved;
    snap.toolForm = true;
    // 旧的纯文本前缀不能代表带有工具历史的实际请求。也不保留原页面的字节副本。
    snap.wire = null;
    delete report.lcp;
    delete report.bytes;
    const layout = report.layout;
    if (Array.isArray(layout) && layout[packed.at]) {
      layout.splice(index, 3,
        { zone: 2, role: 'user', source: '本轮世界书', chars: world.content.length, category: 'lore', tokens: AstraContext.cost(world.content) },
        { zone: 2, role: 'assistant', source: '开场表单', chars: args.length, category: 'history', tokens: AstraContext.cost(args) },
        { zone: 2, role: 'tool', source: '玩家提交', chars: result.content.length, category: 'turn', tokens: AstraContext.cost(result.content) });
    }
    const view = report.preview?.messages;
    if (Array.isArray(view) && view[packed.at]?.role === 'user') {
      view.splice(index, 3, view[packed.at],
        { role: 'assistant', content: '〔表单内容已省略〕' }, { role: 'tool', content: '〔玩家提交已省略〕' });
    } else if (report.preview) delete report.preview;
    const m = report.metrics;
    if (m) {
      m.chars = Math.max(0, (m.chars || 0) - saved);
      m.tools = (m.tools || 0) + 2;
      if (m.breakdown && Array.isArray(layout)) {
        m.breakdown = {};
        for (const { category, tokens } of layout)
          if (tokens && category) m.breakdown[category] = (m.breakdown[category] || 0) + tokens;
      }
      m.estimate = packed.messages.reduce((sum, item) => sum + AstraContext.cost(item === page ? args : item.content), 0);
    }
    report.notes.push('本轮已核对开场表单和玩家提交，原页面保留在聊天中。用量估算未计工具定义和封装。');
  }
  return { plan, earlier, describe, compact, describeFollow };
})();

// 本轮发包副本。开场、已发生的对话和本轮资料分开，系统消息不进工具。
// 不注册新工具，不读存档中已被隐藏的发言。每次从已完成的本轮消息重建。
const HeminiSession = (() => {
  const supported = model => ['pg-gemini-4-neon','pg-gemini-helium'].includes(model);
  const names = ['hemini_context', 'hemini_history'];
  const plain = m => typeof m?.content === 'string' && m.content.trim() &&
    Object.keys(m).every(k => k === 'role' || k === 'content') &&
    !/<%|%>|data:[^\s,]{1,128};base64,|<(?:script|iframe|!doctype|html)\b/i.test(m.content);
  const chat = (r, role) => r && !r.owner && !r.world && r.msg.role === role &&
    /^chatHistory-\d+$/.test(r.id) && plain(r.msg);
  const clean = (m, user) => m && !!m.is_user === user && !m.is_system && !m.extra?.media?.length &&
    !m.extra?.image && !m.extra?.tool_calls && !m.extra?.tool_invocations;
  function record(id, args, content) {
    const name = names[0];
    return [
      { role:'assistant', content:'', tool_calls:[{ type:'function', id,
        function:{ name, arguments:JSON.stringify(args) } }] },
      { role:'tool', tool_call_id:id, name, content:JSON.stringify(content) },
    ];
  }
  const text = m => m.tool_calls?.[0].function.arguments ?? m.content;
  function plan(ctx, data, turn, draft, pair, form, status, config) {
    const skip = why => { status.sessionSkip = why; };
    const rows = draft.pairRows, ms = data.messages, report = turn.report, floor = turn.floor;
    if (!supported(data.model)) return skip('当前连接未适配');
    if (!draft.valid || draft.mixed || draft.ambiguous || draft.automatic || turn.automatic ||
        !rows || rows.length !== ms.length || rows.some((r,i) => r.msg !== ms[i]) ||
        !Object.getOwnPropertyDescriptor(data, 'messages')?.writable ||
        !Array.isArray(report.layout) || report.layout.length !== ms.length)
      return skip('无法确认本轮消息来源');
    if (ctx.ToolManager?.tools?.some(t => names.includes(t?.name || t?.toFunctionOpenAI?.()?.function?.name)))
      return skip('已有同名工具');
    const room = Number(ctx.chatCompletionSettings.openai_max_context) - AstraContext.outputLimit(data) - report.metrics?.estimate;
    if (!Number.isFinite(room) || room < 2048) return skip('上下文余量不足');
    const end = ms.findLastIndex(m => m.role !== 'system'), last = pair ? end-1 : end;
    const player = ctx.chat?.[floor];
    if (floor < 1 || !clean(player,true) || !chat(rows[last],'user') || player.mes !== ms[last].content ||
        (pair ? pair.input !== ms[last] || pair.source !== ms[end] || !plain(pair.source) :
          rows.some(r => r.world) || ms[last-1]?.role === 'user'))
      return skip('玩家发言或资料归属不明');
    // 不移动插在对话中的系统规则。历史只从当前楼向前连续认领，遇到不能确认的楼层立即停止。
    let start = last, opening, firstInput, carryUntil = -1;
    const history = [];
    if (form) {
      start = form.form.index;
      if (floor !== 1 || start !== last-1 || !pair) return skip('无法核对表单');
      opening = JSON.parse(form.messages[start+1].tool_calls[0].function.arguments).game_content;
    } else {
      let at = last, level = floor;
      while (level >= 3 && at >= 1) {
        const a = rows[at-1], b = rows[at];
        if (!chat(a,'assistant') || !chat(b,'user') || b.id !== 'chatHistory-'+(Number(a.id.slice('chatHistory-'.length))+1) ||
            !clean(ctx.chat[level-1],false) || !clean(ctx.chat[level],true) || b.msg.content !== ctx.chat[level].mes) break;
        history.push({level, reply:a.msg.content, input:b.msg.content});
        start = at-1;
        at -= 2;
        level -= 2;
      }
      const greet = ctx.chat[0];
      if (level === 1 && at > 0 && chat(rows[at-1],'assistant') && chat(rows[at],'user') &&
          clean(greet,false) && clean(ctx.chat[1],true) && ctx.chat[1].mes === ms[at].content &&
          ms.slice(0,at-1).every(m => m.role === 'system') &&
          (greet.mes === ms[at-1].content || draft.pins?.get(ms[at-1])?.text === greet.mes)) {
        start = at-1;
        opening = ms[start].content;
        if (floor > 1) firstInput = ms[at].content;
      } else if (clean(greet,false)) {
        // 隐藏首次提交的卡片可能在开场后注入多条深度规则。只认领独立的开场，
        // 绝不跨深度规则配对。中间的系统消息仍是原来的对象，位置相对前后两段不变。
        const head = ms.findIndex(m => m.role !== 'system');
        if (head >= 0 && head < start) {
          const gap = ms.slice(head+1,start);
          const standalone = gap.every(m => m.role === 'system');
          // 成卷后常从新的玩家楼继续。只认领仍在请求里的开场，原位保留中间消息。
          // 不把下一次可见的发言冒充首次提交，也不根据楼号补回被隐藏的内容。
          const archived = level > 1 && ctx.chat.slice(1,level).some(m => m?.is_system && m.extra?.hemini_archive);
          if (history.length || (archived && standalone)) {
            if (chat(rows[head],'assistant') && (standalone || archived) &&
                (greet.mes === ms[head].content || draft.pins?.get(ms[head])?.text === greet.mes) &&
                (!greet.swipes?.length || greet.swipes[greet.swipe_id ?? 0] === greet.mes))
              opening = ms[head].content;
            else if (config.toolForms && config.clean !== 'off')
              opening = HeminiFormHistory.earlier(ctx,ms,draft,head);
          }
          if (opening) { carryUntil = start; start = head; }
        }
      }
      if (!opening && (!history.length || !rows.slice(0,start).some(r => chat(r,'user'))))
        return skip('没有可核对的开场或历史');
    }
    const items = [], labels = [];
    // 上一轮的当前发言在下一轮仍采用相同的记录格式。只从本轮发包副本取值，不复用旧世界状态。
    function sync(level,reply,input,live) {
      const [query,result] = record('hm_sync_'+level,{query:'sync', ...(reply ? {game_content:reply} : {})},
        {role:'user',user_input:input,...(live && pair ? {live_world_state:pair.source.content} : {})});
      add(query,live?'本轮同步':'已配对回复','history');
      add(result,live?'玩家发言':'已配对发言',live?'turn':'history');
    }
    function add(m, source, category) { items.push(m); labels.push({source,category}); }
    if (opening) {
      // 以固定的数据标记开始，不增加扮演台词或额外要求。动态世界书只进入最后一组。
      add({role:'user',content:'{"type":"session_start"}'},'会话起点','history');
      const [call, result] = record('hm_session_start',{query:'opening'},
        {opening:{role:'assistant',game_content:opening}, ...(firstInput && !config.stableCache ? {user_input:firstInput} : {})});
      add(call,'开场记录','history'); add(result,form ? '开场表单' : '开场内容','history');
      if (config.stableCache && firstInput) sync(1,null,firstInput,false);
      for (let i=start+1;i<carryUntil;i++) {
        items.push(ms[i]);
        labels.push({keep:i});
      }
    }
    for (let i=history.length-1;i>0;--i) {
      const {level,reply,input} = history[i];
      if (config.stableCache) { sync(level,reply,input,false); continue; }
      const t = HeminiTurnHistory.pair(names[1], 'turn_hm_'+level, reply, input);
      add(t.opening,'已配对回复','history'); add(t.result,'已配对发言','history');
    }
    sync(floor,history[0]?.reply,ms[last].content,true);
    const old = ms.slice(start,end+1);
    const before = old.reduce((v,m) => v+m.content.length,0);
    const extra = items.reduce((v,m,i) => v+text(m).length+(labels[i].keep == null ? 64 : 0),0)-before;
    if (extra > room-1024) return skip('整理后上下文余量不足');
    const messages = [...ms.slice(0,start), ...items, ...ms.slice(end+1)];
    if (!HeminiTurnHistory.validBoundaries(messages)) return skip('工具记录前缺少可核对的玩家发言');
    return { messages, session:{ start, count:old.length, labels, opening:!!opening, form:!!form,
      live:!!pair, archived: Math.max(0,history.length-1)+(firstInput ? 1 : 0), lore:pair ? AstraContext.cost(pair.source.content) : 0 } };
  }
  function describe(report, snap, packed) {
    const {start,count,labels,opening,form,live,archived,lore} = packed.session;
    const ch = report.channel, m = report.metrics;
    ch.session = {opening,live,archived};
    if (live) ch.sources = 1;
    if (form) ch.form = snap.toolForm = true;
    snap.toolHistory = true;
    snap.wire = null; delete report.lcp; delete report.bytes;
    const block = labels.map(({source,category,keep},i) => {
      if (keep != null) return report.layout[keep];
      const msg = packed.messages[start+i], t = text(msg);
      return {zone:2,role:msg.role,source,category,chars:t.length,tokens:AstraContext.cost(t)};
    });
    const prev = report.layout.splice(start,count,...block);
    const view = report.preview?.messages;
    if (view) view.splice(start,count,...block.map(({role},i) =>
      labels[i].keep != null ? view[labels[i].keep] : {role,content:'〔工具内容已省略〕'}));
    const removed = prev.reduce((n,l) => n+l.chars,0)-block.reduce((n,l) => n+l.chars,0);
    if (removed > 0) report.saved = (report.saved || 0)+removed;
    m.tools += block.filter((r,i) => labels[i].keep == null && (r.role === 'assistant' || r.role === 'tool')).length;
    m.chars -= removed;
    m.estimate = 0;
    m.breakdown = {};
    for (const r of report.layout) {
      m.estimate += r.tokens;
      m.breakdown[r.category] = (m.breakdown[r.category] || 0)+r.tokens;
    }
    if (lore) {
      m.breakdown.turn -= lore;
      m.breakdown.lore = (m.breakdown.lore || 0)+lore;
    }
    report.notes.push('本轮资料按当前聊天重新核对。估算不含外层工具定义。');
  }
  return { supported, plan, describe };
})();

// Hemini 原生请求协议。仅主动启用的语义检索可能短暂等待。缺少证据就把控制权交还酒馆。
const protocolEngine = (() => {
  const KEY = 'hemini-protocol-cfg-v1';
  const DEFAULT = { mode: 'full', memory: 'auto', scenes: false, clean: 'standard', isolate: true, context: true, budget: 2048, apologyRetry: false, formatRepair: false,
    ...Object.fromEntries(Object.keys(HeminiAdvanced.switches).map(k => [k, false])), retrieval: true, keepState: true, deepWorld: true, hooks: true,
    ...(HeminiToolBody ? { toolBody: false, toolForms: false, toolContext: false, toolHistory: false, toolSession: false, forwardEffort: true } : {}) };
  const mainTypes = new Set(['normal', 'swipe', 'regenerate', 'continue']);
  const sideTypes = new Set(['quiet', 'impersonate']);
  const kind = type => type == null || type === '' ? 'normal' : String(type);
  const ctxNow = adapter.getST;
  const diag = HeminiDiagnostics, response = HeminiResponse, adv = HeminiAdvanced;
  const semantic = createSemanticSearch();
  const ui = createProtocolUI(semantic);
  const modelUI = createModelUI(semantic, refresh);
  let stoppedTicket = -1;
  const stream = createStreamRecovery();
  let moduleST, scope, stage, current, previous, summaryRevision;
  let canRepair = false;
  let enabled = true, started = false, capture = false, serial = 0, cycle = 0, streak = 0, tick = 0;
  let lateTimer, continueTimer, refreshTimer, lastMainTicket = 0;
  let bags = new WeakMap(), links = new WeakMap(), hints = new WeakMap(), receipts = new WeakMap();
  const records = [], ledger = new Map(), variableRequests = new Map();
  let isolation = {}, skipped = 0, anchorPending = false;
  const config = readConfig();
  const retry = createApologyRetry({ ctxNow, active, refresh,
    read: () => ({ ticket: tick, enabled: enabled && !runtimeDisposed && config.mode === 'full' && config.apologyRetry }) });

  function normalize(input = {}) {
    const cfg = { ...DEFAULT, ...HeminiWords.config(input) };
    if (['auto','focus','all'].includes(input.memory)) cfg.memory = input.memory;
    if (['full', 'lite', 'off'].includes(input.mode)) cfg.mode = input.mode;
    if (['off', 'light', 'standard', 'deep'].includes(input.clean)) cfg.clean = input.clean;
    for (const key of Object.keys(DEFAULT)) if (typeof DEFAULT[key] === 'boolean' && typeof input[key] === 'boolean') cfg[key] = input[key];
    if (Number.isFinite(input.budget)) cfg.budget = clampNum(input.budget, 0, 8192, 1, 0);
    return cfg;
  }
  function readConfig() {
    try { return normalize(JSON.parse(pocket.readProtocol(KEY) || '{}') || {}); }
    catch { return { ...DEFAULT }; }
  }
  function setConfig(patch) {
    if (!enabled) return;
    const next = normalize({ ...config, ...patch });
    const archiveChanged = next.mode !== config.mode || next.memory !== config.memory;
    if (next.mode !== config.mode) reset();
    else semantic.cancel('query');
    if (previous && ['worldDelta','pluginSplit','stableCache','toolSession'].some(k=>next[k]!==config[k]))
      delete previous.layers;
    Object.assign(config, next);
    if (archiveChanged) {
      semantic.cancel('build');
      try { summaryEngine.syncInjection(config); } catch { skipped++; }
    }
    if (!next.apologyRetry) retry.cancelPending();
    if (!next.reconnect) clearTimeout(continueTimer);
    try {
      // 兼容旧脚本。缺少工具模块时也不抹掉已有偏好。
      const stored = { ...next };
      if (!HeminiToolBody) {
        let prior;
        try { prior = JSON.parse(pocket.readProtocol(KEY) || '{}'); }
        catch { /* 旧值损坏也允许重新保存。 */ }
        for (const key of ['toolBody', 'toolForms', 'toolContext', 'toolHistory', 'toolSession', 'forwardEffort']) if (typeof prior?.[key] === 'boolean') stored[key] = prior[key];
      }
      pocket.saveProtocol(KEY, JSON.stringify(stored));
    }
    catch { notifyPanelToast('浏览器限制存储，本次设置只在当前页面生效。', true); }
    refresh();
    return { ...config };
  }

  function refresh() {
    if (!refreshTimer) refreshTimer = setTimeout(() => {
      refreshTimer = null;
      if (!runtimeDisposed && enabled) { notifyPanelRefresh(); ui.refresh(); }
    }, 80);
  }
  function reanchor() {
    previous = null; summaryRevision = undefined; ledger.clear(); streak = 0; cycle++;
    if (current) current.baselineExpired = true;
  }
  function clearPreview(r) {
    delete r.preview;
    if (r.context) for (const x of r.context.selected) delete x.name;
  }
  function reset(changedChat = false) {
    if (changedChat) { modelUI.close(); semantic.clear(); }
    else semantic.cancel('query');
    HeminiScenes.clear();
    HeminiToolBody?.clear();
    retry.cancel();
    stream.clear();
    reanchor();
    clearTimeout(lateTimer); clearTimeout(continueTimer);
    current = null; stage = null; scope = null; variableRequests.clear();
    records.length = 0; isolation = {}; skipped = 0; capture = false; anchorPending = false;
    bags = new WeakMap(); links = new WeakMap(); hints = new WeakMap(); receipts = new WeakMap();
    ui.clear(); refresh();
  }
  function getEnv() {
    const ctx = ctxNow(), settings = ctx?.chatCompletionSettings;
    if (!ctx || !Array.isArray(ctx.chat) || !Array.isArray(settings?.prompts)) return null;
    if (!CORE_SIGNATURE_IDS.every(id => settings.prompts.some(p => p?.identifier === id))) return null;
    const key = JSON.stringify([ctx.chatId ?? ctx.getCurrentChatId?.(), ctx.characterId, ctx.groupId]);
    if (!scope || scope.key !== key || scope.chat !== ctx.chat) {
      if (scope) reset(true);
      scope = { key, chat: ctx.chat };
    }
    return { ctx, settings, scope };
  }
  function live() {
    if (!enabled || runtimeDisposed || config.mode === 'off') return null;
    const env = getEnv();
    if (!env && scope) reset();
    return env;
  }
  function listen(ctx, name, fn) {
    listenEvent(ctx, ctx.eventTypes?.[name], fn);
  }
  function listenEvent(ctx, event, fn, always = false) {
    const es = ctx.eventSource;
    if (!event || !es?.on || !(es.removeListener || es.off)) return;
    const safe = (...args) => {
      if (!enabled || runtimeDisposed || (!always && config.mode === 'off')) return;
      try {
        const pending = fn(...args);
        if (pending?.then) return pending.catch(() => { skipped++; });
      } catch { skipped++; }
    };
    es.on(event, safe);
    cleanupFns.push(() => { try { (es.removeListener || es.off).call(es, event, safe); } catch { } });
  }

  // 每轮绑定到酒馆实际生成的数组及消息对象。绝不从上轮全局 promptManager 按文本猜来源。
  function onStart(type, args, dry) {
    if (dry) return;
    const env = live();
    if (!env) return;
    HeminiToolBody?.retireLegacy?.(env.ctx);
    clearTimeout(continueTimer);
    const at = Date.now();
    const request = { type: kind(type), automatic: !!args?.automatic_trigger, ticket: ++tick, at };
    semantic.cancel('query');
    if (mainTypes.has(request.type)) {
      lastMainTicket = request.ticket; stream.clear();
      try { summaryEngine.prepareArchive(env.ctx, config); } catch { skipped++; }
    }
    retry.started(request, env.ctx);
    // PROMPT_READY 没有 type。若两次生成先后起步，直到 SETTINGS_READY 才能按真实类型认领。
    // 世界书事件没有请求标识，重叠窗口内一律不借用。已出现多份同类草稿时只观察。
    const waiting = stage && stage.scope === env.scope && at - stage.at <= 60000 && stage.requests.length < 8
      ? stage.requests.filter(r => !r.bound) : [];
    stage = { scope: env.scope, requests: [...waiting, request], readyCount: 0,
      remaining: waiting.length ? stage.remaining + 1 : 1,
      mixed: waiting.length > 0, at, worlds: waiting.length ? null : [] };
  }
  function onWorldLoaded(payload) {
    if (!config.deepWorld || config.mode!=='full' || !stage || stage.mixed || stage.readyCount ||
        stage.scanned || stage.requests.length!==1 || stage.scope!==scope || Date.now()-stage.at>60000) return;
    const req=stage.requests[0];
    if (req.automatic || req.ticket!==tick || req.ticket===stoppedTicket ||
        !['normal','regenerate','swipe'].includes(req.type)) return;
    const env=live();
    if (!env || env.scope!==stage?.scope || env.ctx.groupId!=null || env.ctx.mainApi!=='openai') return;
    stage.scanned=true;
    stage.worldScan=HeminiTurnState.scan(payload);
  }
  function onWorld(entries) {
    if (!stage || stage.scope !== scope || !stage.worlds) return;
    // [] 表示未触发，null 表示无法确定。不能把无法核对的助手注入当成普通旧楼。
    stage.worlds = !stage.worlds.length && Array.isArray(entries) && entries.length <= 256 && Date.now() - stage.at <= 60000
      ? entries.slice() : null;
  }
  function flatten(pm) {
    const out = [];
    let slots = 0;
    function visit(item, depth) {
      if (!item || depth > 6 || typeof item !== 'object') return false;
      const children = Array.isArray(item) ? item : item.getCollection?.() || item.collection;
      if (Array.isArray(children)) {
        // ST 按条目原位置写入，深度注入会留下空槽。只跳过缺失的索引，不能把未知对象当成有效来源。
        slots += children.length;
        if (slots > 8192) return false;
        for (let i = 0; i < children.length; i++) {
          if (Object.hasOwn(children, i) && !visit(children[i], depth + 1)) return false;
        }
      } else if (typeof item.content === 'string' || Array.isArray(item.content) || item.tool_calls) {
        if (out.length >= 2048) return false;
        out.push(item);
      }
      return true;
    }
    return visit(pm.messages, 0) ? out : [];
  }
  function extraAnalysis() {
    try { return W.Mvu?.isDuringExtraAnalysis?.() === true; }
    catch { return false; }
  }
  function variableTaskName(m) {
    if (m.role !== 'system' || typeof m.content !== 'string') return '';
    const line = m.content.slice(m.content.lastIndexOf('\n') + 1).trim();
    return /^use `(mvu_VariableUpdate_[\w-]+)` tool to update variables\.$/.exec(line)?.[1] || '';
  }
  // 助手有时到 SETTINGS_READY 之后才填 schema。先核对 MVU 的三处注入，仅暂存任务指纹和编号。
  function rememberVariableRequest(id, mode, args) {
    if (mode !== 'generate' || typeof id !== 'string' || !id || id.length > 128 || args?.generation_id !== id ||
        !Array.isArray(args.injects) || args.injects.length !== 3 || !extraAnalysis() || !live()) return;
    const [task, open, close] = args.injects;
    if (!args.injects.every(m => m?.role === 'system' && m.position === 'in_chat' && m.should_scan === false) ||
        open.depth !== 2 || open.content !== '<past_observe>' || close.depth !== 1 || close.content !== '</past_observe>' ||
        task.depth !== 0 || typeof task.content !== 'string' || !task.content || task.content.length > 65536) return;
    if (variableRequests.size >= 16) variableRequests.delete(variableRequests.keys().next().value);
    variableRequests.set(id, { at: Date.now(), stamp: heminiStamp(task.content), length: task.content.length,
      tool: variableTaskName(task) });
  }
  function matchVariableRequest(messages) {
    if (!variableRequests.size) return;
    const start = messages.findIndex(m => m?.role === 'system' && m.content === '<past_observe>');
    if (start < 0) return;
    const end = messages.findIndex((m,i) => i > start && m?.role === 'system' && m.content === '</past_observe>');
    if (end < 0) return;
    for (const [id, req] of variableRequests) {
      if (Date.now() - req.at > 60000) continue;
      if (messages.some((m,i) => i > end && m?.role === 'system' && typeof m.content === 'string' &&
          m.content.length === req.length && heminiStamp(m.content) === req.stamp)) return id;
    }
  }
  function onPrompt(event) {
    if (!event || event.dryRun || !Array.isArray(event.chat) || !event.chat.length || event.chat.length > 2048) return;
    const env = live();
    if (!env) return;
    // 变量解析和下次正文可能重叠。明确的额外任务不能消耗已经开始的正文请求。
    const extra = extraAnalysis();
    const variableId = extra ? matchVariableRequest(event.chat) : undefined;
    const pending = variableId ? null : stage;
    if (pending) {
      if (pending.scope !== env.scope || Date.now() - pending.at > 120000) return;
      pending.readyCount++;
      if (--pending.remaining === 0) stage = null;
    } else if (!extra || !config.isolate || event.chat.some(m => links.has(m))) return;
    // 酒馆助手的额外解析没有原生生成起点。只保留这一份草稿的来源，不创建主回合或借用其票号。
    const origin = pending || { helper: true, variableId, scope: env.scope, at: Date.now(), messages: event.chat.slice() };
    const draft = { ...origin, group: pending, pins: new WeakMap(), overrides: new Set(), ready: false };
    bags.set(event.chat, draft);
    let items = [];
    try {
      const pm = moduleST?.promptManager || env.ctx.promptManager;
      draft.overrides = new Set(pm?.overriddenPrompts || []);
      if (pm?.messages && !env.settings.squash_system_messages) items = flatten(pm);
    } catch { /* 来源不可读时仍绑定本轮，降为只观察，不借用上一轮记录。 */ }
    // ST 1.19 的 getChat 会丢弃无工具调用的空串，有些适配器则保留。
    // 以实际发包为准，仍须逐项核对角色、内容、名字与工具对象。
    if (items.length > event.chat.length) items = items.filter(it => it.content !== '' || it.tool_calls);
    const ok = items.length === event.chat.length && items.every((it, i) => {
      const m = event.chat[i];
      return m && m.role === it.role && m.content === it.content && (m.name || '') === (it.name || '') &&
        (!it.tool_calls || it.tool_calls === m.tool_calls);
    });
    draft.valid = ok;
    for (const [i, msg] of event.chat.entries()) {
      if (!msg || typeof msg !== 'object') continue;
      links.set(msg, draft);
      if (ok) draft.pins.set(msg, { id: items[i].identifier || '', role: msg.role, text: msg.content,
        parts: Array.isArray(msg.content) ? msg.content.map(p => p?.type === 'text' ? p.text : p) : null });
    }
  }
  function onAfter(data, dry) {
    if (dry || !Array.isArray(data?.prompt)) return;
    const draft = bags.get(data.prompt);
    if (!draft || draft.scope !== scope || draft.used) return;
    draft.ready = true;
    draft.packets = hints.get(data.prompt) || [];
    hints.delete(data.prompt);
  }

  // 卡片适配器在 PROMPT_READY 或 GENERATE_AFTER_DATA 传数组引用。只接受当前轮次的显式资料。
  function offerContext(prompt, packet) {
    try {
      if (!enabled || runtimeDisposed || config.mode !== 'full' || !Array.isArray(prompt) || !prompt.length ||
        packet?.schema !== 1 || typeof packet.source !== 'string' || !/^[\w.\-\u3400-\u9fff]{1,72}$/u.test(packet.source)) return false;
      const draft = bags.get(prompt);
      if (draft?.used || (draft && draft.scope !== scope)) return false;
      const packets = draft?.packets || hints.get(prompt) || [];
      if (packets.length >= 8) return false;
      packets.push(packet);
      if (!draft?.packets) hints.set(prompt, packets);
      return true;
    } catch { return false; }
  }
  function bind(messages, env, type, helper) {
    let draft = null;
    for (const msg of messages) {
      const candidate = links.get(msg);
      if (!candidate) continue;
      if (draft && candidate !== draft) return null;
      draft = candidate;
    }
    if (!draft || !draft.ready || draft.used || draft.scope !== env.scope) return null;
    if (draft.helper) {
      if (draft !== helper || !draft.valid || Date.now() - draft.at > 60000 || messages.length !== draft.messages.length ||
          !messages.every((m,i) => m === draft.messages[i] && m.role === draft.pins.get(m)?.role &&
            m.content === draft.pins.get(m)?.text && typeof m.content === 'string')) return null;
      draft.used = true;
      return draft;
    }
    const matches = draft.requests.filter(r => r.type === type);
    const request = matches.findLast(r => !r.bound);
    if (!request || Date.now() - request.at > 180000) return null;
    request.bound = true;
    draft.ticket = request.ticket;
    draft.automatic = request.automatic;
    draft.ambiguous = matches.length > 1 && draft.group.readyCount > 1;
    // 只有一份草稿时，先前同类起点没有产生发包。认领最新一轮，不继承旧世界书。
    // 若已看到多份同类草稿，无法判断它们的先后，保留原请求。
    if (matches.length > 1 && !draft.ambiguous) {
      const stale = matches.filter(r => !r.bound);
      for (const r of stale) r.bound = true;
      draft.mixed = draft.requests.some(r => r.type !== type);
      if (stage === draft.group) {
        stage.remaining -= stale.length;
        if (stage.remaining <= 0) stage = null;
      }
    }
    draft.used = true;
    return draft;
  }
  function materialize(messages, draft) {
    return messages.map(msg => {
      const pin = draft.pins.get(msg);
      const known = pin && msg.role === pin.role && msg.content === pin.text && (!pin.parts ||
        (pin.parts.length === msg.content.length && pin.parts.every((t, i) => {
          const p = msg.content[i];
          return (p?.type === 'text' ? p.text : p) === t;
        })));
      return { msg, id: known ? pin.id : '' };
    });
  }

  // 变量工具可以挂在普通聊天上。只凭工具名或 required 都不能把主对话当成变量任务。
  function isMvuTask(data, helper = false) {
    const schema = data.json_schema?.name || data.response_format?.json_schema?.name;
    if (/^mvu_json_patch$/i.test(schema || '')) return true;
    if (typeof data.model === 'string' && /^mvu-pi-prompt-capture:\S+$/.test(data.model)) return true;
    // 助手先注册 auto，MVU 在稍后的监听中设 required。普通生成不能凭 auto 进入后台。
    if (data.tool_choice !== 'required' && !(helper && data.tool_choice === 'auto')) return false;
    if (!Array.isArray(data.tools) || data.tools.length !== 1) return false;
    const tool = data.tools[0], fn = tool?.function;
    if (tool?.type !== 'function' || typeof fn?.name !== 'string' ||
        !/^mvu_VariableUpdate_[\w-]+$/.test(fn.name) || fn.parameters?.properties?.delta?.type !== 'string') return false;
    // MVU 额外解析在系统任务末尾写入本次实例的工具名，用户发言、历史示例均不作依据。
    return data.messages.some(m => variableTaskName(m) === fn.name);
  }

  function route(data, type) {
    if (sideTypes.has(type)) return type;
    if (!mainTypes.has(type)) return 'other';
    // 工具列表只表示可调用的能力。MVU 也会在普通剧情回合注册变量工具。
    if (isMvuTask(data)) return 'mvu';
    if (data.messages.some(m => m?.role === 'system' && typeof m.content === 'string' &&
        /^\s*(?:<!--\s*)?mvu-pi-prompt-capture:/i.test(m.content))) return 'mvu';
    return '';
  }

  function isVariableHelper(draft, data) {
    if (!config.isolate || !extraAnalysis()) return false;
    const req = variableRequests.get(draft.variableId);
    if (draft.variableId && !req) return false;
    if (isMvuTask(data, true)) return true;
    // 聊天与格式化解析不会声明函数。只有可核对的助手任务才允许走无工具路径。
    return !!req && !req.tool && (data.tools == null || Array.isArray(data.tools) && !data.tools.length) &&
      (data.tool_choice == null || ['none','auto'].includes(data.tool_choice)) && !data.response_format && !data.json_schema;
  }

  function lastUser(chat, end = chat.length) {
    for (let i = end - 1; i >= 0; --i) if (chat[i]?.is_user && !chat[i]?.is_system) return i;
    return -1;
  }
  const userStamp = m => heminiStamp(typeof m?.mes === 'string' ? m.mes : '');
  function stateOf(rows) {
    return rows.some(r => !r.owner && !['user', 'tool'].includes(r.msg.role) &&
      (r.msg.tool_calls || /^(?:EJS 模板|数据库|柏宝书|变量或状态|动态宏)$/.test(AstraContext.sourceTag(r.id, r.msg.content))));
  }

  function restrictedTurn(ctx, rows, data, type) {
    return !!(ctx.groupId || type === 'continue' || adv.hasFormat(data) || data.n > 1 ||
      data.request_images || rows.some(r => r.msg.role === 'tool' || r.msg.tool_calls) ||
      rows.at(-1)?.msg.role === 'assistant' || ctx.chatCompletionSettings.squash_system_messages);
  }
  const recentOf = (chat, floor) => chat.slice(Math.max(floor - 4, 0), Math.max(floor, 0)).filter(m => m && !m.is_system)
    .map(m => String(m.mes || '').slice(-1200)).join('\n');
  function enrich(rows, draft, env, report, data, floor, prior) {
    const { ctx, settings } = env;
    const format = adv.hasFormat(data);
    const restricted = restrictedTurn(ctx, rows, data, report.type);
    const full = config.mode === 'full' && !restricted;
    const declared = full && config.context && !draft.packets?.length ? AstraContext.fromCard(ctx) : null;
    const packets = declared ? [declared] : draft.packets || [];
    const stateful = stateOf(rows) || packets.some(p => p.stateful === true);
    const allowState = full && config.context && packets.length === 1 && packets[0].stateSnapshot === true &&
      rows.some(r => r.msg.role === 'system' && r.msg.content === packets[0].stateText &&
        typeof r.msg.content === 'string' && r.msg.content.length > 0);

    if (restricted) report.notes.push('群聊、续写、工具、预填或格式限制，本轮保留原消息顺序。');
    if (stateful) report.notes.push('检测到动态卡或插件，保留原生注入位置。');
    // 酒馆给深度注入也分配 chatHistory-N，组包后没有 injected 标志。
    // 同一轮含助手角色注入时，无法从历史中逐条分辨，留给酒馆处理。
    const ambiguous = !draft.worlds || settings.prompts.some(p => p?.role === 'assistant' && +p.injection_position === 1 && p.content) ||
      Object.values(ctx.extensionPrompts || {}).some(p => p && +p.position === 1 && +p.role === 2 && p.value) ||
      draft.worlds.some(w => w && +w.position === 4 && +w.role === 2);
    if (ambiguous && config.clean !== 'off') report.notes.push('助手消息可能混有深度资料，本轮保留全部旧楼。');
    const allowHistory = !format && !ambiguous && HeminiHistory.clean(rows, config, settings, report, allowState, ctx.extensionSettings);
    if (!full) return { rows, restricted: true };

    const slot = list => list.findLastIndex(r => diag.isHistory(r) && ['user', 'assistant'].includes(r.msg.role)) + 1;
    const index = slot(rows);
    let schema;
    if (config.structured && packets.length) schema = adv.schema(data, packets, report);
    if (!index) return { rows, schema, restricted: true };
    if (config.hooks) {
      const targets = rows.filter(r => r.owner === 'hemini_slate_cot');
      if (targets.length === 1) {
        const steps = AstraContext.thinking(rows.filter(r => r.msg.role === 'system' &&
          ['charDescription', 'charPersonality', 'scenario', 'worldInfoBefore', 'worldInfoAfter'].includes(r.id))
          .map(r => r.msg.content));
        if (steps.length) {
          const dest = targets[0];
          dest.msg = { ...dest.msg, content: [dest.msg.content, ...steps.map(s => s.line)].join('\n') };
          report.hooks = steps.map(s => s.order);
        }
      }
    }
    const fixedLayout=config.world || config.depth || config.worldDelta || config.pluginSplit;
    if (config.prefix && fixedLayout)
      report.notes.push('已启用资料分流或深度调整，固定规则保留原位，避免开头随条目触发来回变化。');
    if (config.prefix && !fixedLayout && !stateful && !ambiguous && !draft.mixed && !draft.automatic && !draft.worlds.length &&
        !packets.length && !schema && !report.hooks.length)
      rows = adv.prefix(rows, data, report);
    if (config.scenes && allowHistory && !stateful && !draft.mixed && !draft.automatic && !packets.length &&
        !draft.worlds.length && floor > 1 && !ctx.chat.some(m => m?.variables || m?.extra?.variables)) {
      const scenes = HeminiScenes.condense(rows, config, settings, data);
      if (scenes) report.scenes = scenes;
    }
    const addCards = config.context && packets.length && config.budget > 0;
    const refs = addCards ? HeminiLayers.references(rows,ctx,draft.worlds) : null;
    let layers, pluginTail = [];
    if ((config.worldDelta || config.pluginSplit || config.stableCache) &&
        !ambiguous && !stateful && !schema && !draft.mixed && !draft.automatic && !data.enable_web_search &&
        !data.custom_prompt_post_processing && data.toolConfig==null && data.tool_config==null && data.parallel_tool_calls==null) {
      try {
        layers = HeminiLayers.begin(rows, config, ctx, data, report, prior);
        if (layers && config.pluginSplit) {
          const plugin = layers.extract(rows);
          rows = plugin.rows; pluginTail = plugin.tail;
        }
      } catch { layers = null; report.notes.push('无法核对资料来源，保留原有整理方式。'); }
    }
    let insert = report.prefixed || pluginTail.length ? slot(rows) : index;
    if (!stateful && draft.worlds && (config.world || config.depth || layers?.group)) {
      const moved = adv.relocate(rows, draft.worlds, config, report, layers?.group);
      rows = moved.rows;
      insert = slot(rows);
      rows.splice(insert, 0, ...moved.tail.map(r => ({ ...r, tail: true })));
      insert += moved.tail.length;
    }
    if (pluginTail.length) {
      rows.splice(insert, 0, ...pluginTail);
      insert += pluginTail.length;
    }
    const addMemory = HeminiMemory.limitsFor(config) && summaryEngine.hasArchive();
    if (addCards || addMemory) {
      const chat = ctx.chat;
      const input = floor >= 0 ? chat[floor].mes : '';
      const recent = recentOf(chat, floor);
      // 所有追加资料共享同一份可用额度。先分配本轮事实，发送时则把历史放在当前事实之前。
      const { existing, budget, free, overhead } = AstraContext.room(rows, Number(settings.openai_max_context), data, config.budget);
      let available = free, cardText, separated;
      if (addCards) {
        const hints = config.retrieval ? packets.flatMap(p => Array.isArray(p.rankHints) ? p.rankHints.slice(0, 64) : []) : [];
        for (const text of refs.parts) existing.add(text);
        const plan = AstraContext.plan(packets, { input, recent, existing, bundles:refs.bundles, hints, budget, ranked: draft.ranked });
        report.context = { stats: plan.stats, selected: plan.cards.map(c => ({
          level: c.level, type: c.type, cost: c.cost, reasons: c.reasons,
          ...(capture ? { name: diag.safeText(c.name) } : {}) })) };
        if (plan.stats.limited) report.notes.push('本轮最多检查 512 条候选资料。');
        if (plan.stats.clipped) report.notes.push('有必要资料超出本轮预算。已跳过超额内容，原对话照常发送。');
        if (plan.content && !existing.has(plan.content)) {
          cardText = plan.content;
          separated = layers?.cards(plan, available, overhead, budget);
          available = Math.max(0, available - (separated?.cost ?? (AstraContext.cost(cardText) + overhead)));
          for (const group of separated?.groups || []) existing.add(group.msg.content);
          existing.add(cardText);
          for (const card of plan.cards) existing.add(card.text);
        }
      }
      if (addMemory) {
        // 开场表单和单独传递世界书需要保留原有的 2048 余量。新召回不能把配对挤掉。
        if (config.toolBody && data.stream && data.chat_completion_source === 'custom' &&
            /^pg-gemini-[\w.-]+$/i.test(data.model || '') && (config.toolContext ||
              (config.toolForms || config.toolSession) && HeminiSession.supported(data.model)) && rows.some(r => r.world)) available = Math.max(0, available - 2048);
        const recall = summaryEngine.recall(ctx, rows, { input, recent, available, existing, cfg: config, ranked: draft.ranked });
        if (recall) {
          report.memory = recall.stats;
          if (recall.content && !existing.has(recall.content))
            rows.splice(insert++, 0, { id: '@recall', tail: true, msg: { role: 'system', content: recall.content } });
        }
      }
      if (separated) rows.splice(insert, 0, ...separated.groups);
      else if (cardText) rows.splice(insert, 0, { id: '@card', tail: true, msg: { role: 'system', content: cardText } });
    }
    // 区分动态卡与一次性插件供稿。只有前者可能在 PG 返回纯提示、状态未变化时重新按原生候选生成。
    const stateOnly = stateful && !schema && !packets.length;
    // 这里的来源编号已在清理前核对。只把本轮准备发出的副本交给实验功能。
    if ((config.toolHistory || config.toolSession) && config.toolBody && !ambiguous && !schema && !draft.mixed && !draft.ambiguous)
      draft.pairRows = rows;
    return { rows, schema, stateOnly, layers, restricted: stateful || !!schema || !!draft.packets?.length, staticCard: !!declared };
  }
  function commit(data, rows, schema) {
    const messages = rows.map(r => r.msg);
    const changed = messages.length !== data.messages.length || messages.some((m, i) => m !== data.messages[i]);
    if (!messages.length || !changed && !schema) return;
    // 先完成所有计算和可写性检查，最后一次性提交草稿。绝不改写宿主原始消息对象。
    const desc = Object.getOwnPropertyDescriptor(data, 'messages');
    if (changed && !desc?.writable || schema && (!Object.isExtensible(data) || 'json_schema' in data)) return false;
    if (schema) data.json_schema = schema;
    try { if (changed) data.messages = messages; }
    catch (e) { if (schema) delete data.json_schema; throw e; }
  }

  // 流式、入楼与结束事件没有请求编号。只有认领新主请求后才解除旧归属。
  function detachMain() {
    const baseline = { previous, streak };
    stream.clearWait(current);
    if (current && !current.result.ended && !current.result.received && !current.result.stopped)
      current.result.classification = 'superseded';
    clearTimeout(lateTimer); clearTimeout(continueTimer);
    if (records.length) clearPreview(records[0]);
    current = null; previous = null; streak = 0;
    refresh();
    return baseline;
  }
  function onSettingsReady(data) {
    if (!Array.isArray(data?.messages) || receipts.has(data)) return;
    const env = live();
    if (!env) return;
    const time = Date.now(), type = kind(data.type);
    const unmatched = () => {
      // 外部扩展可直接发 SETTINGS_READY。既无起点又无有效归属的包不能终止主回合。
      if (!data.type || !mainTypes.has(type) || (current && lastMainTicket <= current.ticket)) return;
      detachMain(); skipped++;
    };
    if (!data.messages.length || data.messages.length > 2048 || !data.messages.every(m => m && typeof m === 'object')) {
      unmatched();
      return;
    }
    const first = links.get(data.messages[0]);
    const helper = first?.helper ? first : null;
    if (helper && (type !== 'normal' || !isVariableHelper(helper, data))) return;
    const background = helper ? 'mvu' : route(data, type);
    const draft = bind(data.messages, env, type, helper);
    if (helper && !draft) return;
    if (background && background !== 'other') isolation[background] = (isolation[background] || 0) + 1;
    if (!draft || background === 'other') { if (!background) unmatched(); return; }
    const baseline = background ? null : detachMain();
    const { settings, ctx } = env;
    let rows = materialize(data.messages, draft);
    const map = adapter.readPromptMapFromOai(settings, ctx.characterId);
    const known = adv.catalog(settings, map, String(ctx.name1 || ''), draft.overrides);
    adv.identify(rows, known);
    const trusted = !draft.ambiguous && draft.valid && rows.some(r => r.owner || diag.isHistory(r));
    if (background) {
      if (trusted && config.isolate) {
        const filtered = rows.filter(r => !r.owner);
        if (filtered.some(r => r.msg.role !== 'tool' && (r.msg.content || r.msg.tool_calls)) &&
          commit(data, filtered) !== false) isolation.stripped = (isolation.stripped || 0) + rows.length - filtered.length;
      }
      refresh(); return;
    }

    const chat = ctx.chat, floor = lastUser(chat);
    const at = rows.findLastIndex(r => r.msg.role !== 'system'), wi = ctx.extensionPrompts?.customDepthWI_0_1;
    if (wi?.role === 1 && wi.position === 1 && wi.depth === 0 && typeof wi.value === 'string' && wi.value.trim() &&
        rows[at]?.msg.role === 'user' && rows[at - 1]?.msg.role === 'user' && rows[at - 1].msg.content === chat[floor]?.mes &&
        draft.pins.get(rows[at].msg)?.text?.trim?.() === wi.value.trim()) rows[at].world = true;
    const finish = () => finishMain({ env, data, draft, baseline, rows, map, time, type, trusted, floor });
    const model = semantic.state();
    const processor = ctx.streamingProcessor;
    const aborted = () => processor?.abortController?.signal?.aborted || processor?.isStopped || processor?.isFinished;
    const taken = () => 'tools' in data || 'tool_choice' in data || adv.hasFormat(data) ||
      data.toolConfig != null || data.tool_config != null || data.parallel_tool_calls != null;
    if (!trusted || (!model.embed && !model.rank) || config.mode !== 'full' || floor < 0 || draft.mixed ||
        draft.automatic || draft.ticket !== tick || taken() || aborted() || restrictedTurn(ctx, rows, data, type) ||
        rows.some(r => typeof r.msg.content !== 'string')) return finish();
    const pool = summaryEngine.getMemoryPlan(ctx, rows)?.pool || [];
    const packets = model.cards && config.context && config.budget ? (draft.packets?.length ?
      draft.packets : [AstraContext.fromCard(ctx)].filter(Boolean)) : [];
    if (!pool.length && !packets.length) return finish();
    const player = chat[floor], input = player.mes, recent = recentOf(chat, floor), before = cycle;
    const messageId = processor?.messageId;
    // 仅取当前已发送的玩家原话。深度为零的世界书也可能是最后一条 user。
    const sent = rows.findLast(r => !r.world && diag.isHistory(r) && r.msg.role === 'user')?.msg.content;
    if (typeof input !== 'string' || !input.trim() || sent?.trim() !== input.trim()) return finish();
    const messages = data.messages, request = messages.map(m => ({ m, role: m.role, text: m.content, name: m.name }));
    const { model: provider, stream: streaming, chat_completion_source: source } = data;
    const signal = processor?.abortController?.signal;
    const stop = () => { if (tick === draft.ticket) semantic.cancel('query'); };
    signal?.addEventListener?.('abort', stop, { once: true });
    // 检索超时仍走原流程。停止、换流、切聊或其他插件接管请求后不再提交旧草稿。
    return semantic.search({ input, recent, pool, packets }).catch(() => null).then(result => {
      const now = live();
      if (before !== cycle || draft.ticket !== tick || draft.ticket === stoppedTicket || now?.scope !== env.scope ||
          now.ctx.streamingProcessor !== processor || processor?.abortController?.signal !== signal ||
          processor?.messageId !== messageId || signal?.aborted || aborted() || taken() ||
          data.model !== provider || data.stream !== streaming || data.chat_completion_source !== source ||
          kind(data.type) !== type || restrictedTurn(now.ctx, rows, data, type) ||
          chat[floor] !== player || player.mes !== input || lastUser(chat) !== floor ||
          data.messages !== messages || messages.length !== request.length ||
          request.some(({ m, role, text, name }, i) => m !== messages[i] || role !== m.role || text !== m.content || name !== m.name)) return;
      draft.ranked = result?.picked;
      draft.semantic = result?.stats;
      return finish();
    }).finally(() => signal?.removeEventListener?.('abort', stop));
  }

  function finishMain({ env, data, draft, baseline, rows, map, time, type, trusted, floor }) {
    const { ctx } = env, chat = ctx.chat;
    const report = { id: ++serial, type, floor, notes: [], cleaned: 0, saved: 0, moved: 0, hooks: [],
      result: response.outcome(), trusted, mode: config.mode };
    if (draft.semantic) report.semantic = draft.semantic;
    if (config.deepWorld && draft.scanned && !draft.worldScan && !draft.mixed)
      report.notes.push('本轮没有扩展扫描。已有深度、酒馆自动扩搜或条目条件优先。');
    if (draft.worldScan && !draft.mixed) {
      report.worldScan = draft.worldScan;
      const {count,from,depth,delegated} = draft.worldScan;
      if (delegated) report.notes.push(delegated+' 条世界书候选含独立深度、条件、宏或特殊位置，沿用酒馆原扫描规则。');
      if (count) report.notes.push(count+' 条世界书候选从回看 '+from+' 楼扩大到 '+depth+' 楼。实际触发和取舍由酒馆决定。');
    }
    const revision = summaryEngine.getRevision?.() || '';
    if (summaryRevision != null && revision !== summaryRevision) {
      reanchor(); baseline.previous = null; report.notes.push('剧情档案已更新，重新建立比较基线。');
    }
    summaryRevision = revision;
    if (draft.mixed) report.notes.push(draft.ambiguous ? '同类请求同时开始，本轮只观察。' : '多轮同时开始，世界书留在原位。');
    if (!trusted && !draft.ambiguous) report.notes.push('本轮未核对到酒馆条目来源，只观察，不改写。');
    if (trusted && !draft.mixed && !adv.hasFormat(data)) HeminiWords.apply(rows, config, report, AstraContext.outputLimit(data));
    const plan = trusted ? enrich(rows, draft, env, report, data, floor, baseline.previous) : { rows, restricted: true };
    const snap = diag.describe(plan.rows, data, report, capture, Number(env.settings.openai_max_context));
    if (config.mode === 'full') {
      diag.compare(baseline.previous, snap, report);
      const prior = lastUser(chat, floor);
      const base = ledger.get(prior);
      report.base = base && base.stamp === userStamp(chat[prior]) ? prior : null;
      report.delta = diag.delta(report.base == null ? null : base.dynamic, snap.dynamic);
      if (report.lcp && !report.lcp.stable && baseline.previous?.prefixCount)
        report.notes.push('前部资料已变化，按最新设定发送。');
    }
    if (commit(data, plan.rows, plan.schema) === false) { skipped++; return; }
    if (plan.schema) report.structured = true;
    anchorPending = false;
    if (config.mode === 'full') previous = draft.ambiguous ? null : snap;
    streak = report.lcp?.stable && !report.lcp?.providerChanged ? baseline.streak + 1 : 0;
    report.streak = streak;
    records.unshift(report); records.length = Math.min(records.length, 3);
    const guarded = draft.mixed || plan.restricted || map.addon_mvu_force === true;
    const pg = data.chat_completion_source === 'custom' && /^pg-gemini-[\w.-]+$/i.test(data.model || '');
    current = { scope, report, result: report.result, type, at: time, ticket: draft.ticket, cycle, floor,
      pg, pgStream: data.stream === true && pg,
      // 普通插图和状态栏也能打开同步提示。只允许未写入聊天、无变量副作用的工具正文走静默处理。
      pgDisplayOnly: pg && map.addon_mvu_force===true && !draft.mixed && !plan.restricted && !plan.staticCard &&
        !chat[floor]?.variables && !chat[floor]?.extra?.variables && !HeminiTurnState.hasRecord(chat[floor-1]),
      pgStateOnly: pg && plan.stateOnly && !draft.mixed && map.addon_mvu_force !== true,
      stamp: userStamp(chat[floor]), dynamic: snap.dynamic, automatic: draft.automatic,
      restricted: guarded || plan.staticCard, allowSwipe: !guarded, chatLen: chat.length,
      expected: { pg, formatRepair:config.formatRepair, options: !!map.addon_guided_options, clock: !!map.addon_scene_clock } };
    receipts.set(data, current);
    report.channel = { path: 'direct', stream: data.stream === true };
    if (HeminiToolBody) {
      const channelConfig = config.stableCache && !plan.layers ? {...config,stableCache:false} : config;
      try { HeminiToolBody.configure(ctx, data, current, draft, channelConfig, snap, stream.clearWait); }
      catch { report.notes.push('本轮保留酒馆原有通道。'); }
      if (snap.toolForm || snap.toolHistory) report.streak = streak = 0;
      if (report.lcp && !report.lcp.providerChanged && (baseline.previous?.toolBody !== snap.toolBody ||
          baseline.previous?.toolContext !== snap.toolContext || baseline.previous?.effort !== snap.effort)) {
        report.lcp.providerChanged = true;
        report.streak = streak = 0;
        report.notes.push('工具正文通道或思考强度切换，不能据此前缀推算缓存。');
      }
    }
    try { plan.layers?.finish(snap); }
    catch { delete snap.layers; report.notes.push('本轮未记录资料变化和前缀。'); }
    retry.bound(current, ctx);
    stream.bind(current, ctx, data);
    report.ms = Date.now() - time;
    refresh();
  }

  function active() {
    if (!current || current.scope !== scope || Date.now() - current.at > 1800000) return null;
    const env = live();
    if (!env || !current || current.scope !== env.scope || current.stamp !== userStamp(env.ctx.chat[current.floor])) return null;
    return current;
  }
  function recordAccepted(t) {
    const o = t.result;
    if (t.cycle !== cycle || t.baselineExpired || config.mode !== 'full' || t.floor < 0 ||
        !o.received || !o.bodyPresent || o.stopped || o.tool || o.possibleRefusal ||
        o.conflict || o.failed || ['blocked', 'length', 'tool', 'disconnect', 'error'].includes(response.completion(o, t.report.channel))) return;
    if (!t.report.trusted) return;
    ledger.set(t.floor, { stamp: t.stamp, dynamic: t.dynamic, id: t.report.id });
    if (ledger.size > 24) ledger.delete(ledger.keys().next().value);
  }
  function review(t) {
    if (current !== t) return;
    response.finish(t.result, t.report.channel);
    if (t.result.failed && t.ticket === tick) stream.show(t, ctxNow());
    if (ledger.get(t.floor)?.id === t.report.id) ledger.delete(t.floor);
    recordAccepted(t);
    retry.review(t);
    refresh();
    if (!config.reconnect || !t.authorized || t.retried || t.ticket !== tick || config.mode !== 'full') return;
    clearTimeout(continueTimer);
    continueTimer = setTimeout(() => {
      try {
        if (t !== active() || t.ticket !== tick || t.cycle !== cycle || !config.reconnect || !t.reply) return;
        const ctx = ctxNow();
        if (!adv.canContinue(t, ctx, t.reply)) return;
        t.retried = true;
        t.report.notes.push('适配器确认断流，已请酒馆续写一次。');
        Promise.resolve(ctx.generate('continue')).catch(() => {
          if (enabled && !runtimeDisposed) { t.report.notes.push('续写请求未成功，保留已有正文。'); refresh(); }
        });
      } catch { /* 续写可选，不传播到宿主 */ }
    }, 900);
  }

  function reportUsage(data, value) {
    try {
      const t = receipts.get(data);
      if (!t || t !== active() || t.result.stopped || t.cycle !== cycle) return false;
      const counts = diag.usage(value);
      if (!counts) return false;
      const prior = t.report.usage || {};
      const next = { ...prior, ...counts };
      if (counts.input != null && counts.input !== prior.input && counts.cached == null) delete next.cached;
      t.report.usage = next;
      refresh();
      return true;
    } catch { return false; }
  }
  function reportTransport(data, hint) {
    try {
      if (hint?.usage || hint?.usageMetadata) reportUsage(data, hint);
      const t = receipts.get(data);
      if (!t || t !== active() || t.result.stopped) return false;
      if (!response.evidence(t.result, hint)) {
        if (t.result.conflict) { t.authorized = false; review(t); }
        return false;
      }
      t.authorized = config.reconnect && hint.allowContinue === true && t.result.upstream === 'disconnect';
      review(t);
      return true;
    } catch { return false; }
  }
  function onStream(value) {
    const t = current;
    if (!t || t.result.stopped || t.result.ended || typeof value !== 'string') return;
    t.result.classification = 'streaming';
    t.result.streamChars = value.length;
    if (t.result.firstFrameMs == null) t.result.firstFrameMs = Math.max(0, Date.now() - t.at);
    if (t.result.firstTextMs == null && /\S/.test(value)) t.result.firstTextMs = Math.max(0, Date.now() - t.at);
    retry.progress(t, value);
    if (t.report.channel.path === 'pending') {
      if (t.result.firstTextMs == null) stream.wait(t, ctxNow());
      else stream.clearWait(t);
    }
  }
  // MVU 可能先把初始变量复制给新候选。写入前事件只证明本候选进入过处理，不证明字段更新成功。
  const mvuBeforeWrite = 'mag_before_message_update';
  function onMvuWrite(event) {
    const t = active(), id = event?.message_id, swipe = event?.swipe_id;
    if (!t || !Number.isInteger(id) || id <= t.floor || !Number.isInteger(swipe) || swipe < 0) return;
    const chat = t.scope.chat, m = chat[id];
    if (id !== chat.length - 1 || !m || m.is_user || m.is_system || (t.reply && m !== t.reply) ||
        (m.swipe_id ?? 0) !== swipe) return;
    t.variableTarget = { msg: m, swipe };
  }
  // 变量扩展有时在最终渲染后才完成回写，接下来的 MESSAGE_UPDATED 会使当前回合失效。
  // 清理前只补登记这条回复、同一候选已有记录的事实。绝不重复发出收件事件。
  function noteVariableWrite(id) {
    const t=active(), target=t?.variableTarget;
    if (!target || !Number.isInteger(id) || id!==t.scope.chat.length-1 || !t.result.received ||
        t.result.stopped || W.Mvu?.events?.BEFORE_MESSAGE_UPDATE!==mvuBeforeWrite) return;
    const m=t.scope.chat[id];
    if (m!==t.reply || target.msg!==m || m.is_user || m.is_system || (m.swipe_id??0)!==target.swipe ||
        t.replySwipe!==target.swipe || userStamp(m)!==t.replyStamp) return;
    t.result.variableProcessing=true;
    t.result.variableRecord=HeminiTurnState.hasRecord(m);
  }
  function onMessage(id, type, rendered) {
    const t = active();
    if (!t || !Number.isInteger(id) || id <= t.floor || (type && kind(type) !== t.type &&
        !(t.type === 'continue' && ['append', 'appendFinal'].includes(type)) && !(type === 'normal' && ['swipe', 'regenerate'].includes(t.type)))) return;
    const ctx = ctxNow(), chat = ctx.chat, m = chat[id];
    // 酒馆助手重绘变量面板时只传楼号，不能把原楼的重绘认作新的收件。
    if (rendered && !type && !t.reply && ctx.eventTypes?.MESSAGE_RECEIVED) return;
    if (!m || m.is_user || id !== chat.length - 1 || id < t.chatLen - 1 || id > t.chatLen ||
        (t.type === 'normal' && id < t.chatLen && !m.extra?.tool_invocations)) return;
    if (t.reply && t.reply !== m) return;
    stream.clearWait(t);
    t.reply = m;
    t.replyStamp = userStamp(m);
    t.replySwipe = m.swipe_id ?? 0;
    if (t.ticket === tick) stream.observe(t, ctx);
    response.read(t.result, m, t.expected, rendered);
    try {
      if (W.Mvu?.events?.BEFORE_MESSAGE_UPDATE === mvuBeforeWrite) {
        const target = t.variableTarget;
        t.result.variableProcessing = target?.msg === m && target.swipe === (m.swipe_id ?? 0);
      }
    } catch { /* 插件卸载时仍按酒馆的收件继续。 */ }
    if (rendered) response.checkView(t.result, id);
    review(t);
  }
  function onEnd() {
    const t = active();
    if (!t || t.result.ended) return;
    HeminiToolBody?.clear();
    stream.clearWait(t);
    t.result.ended = true;
    if (t.ticket === tick) stream.observe(t, ctxNow());
    if (t.report.channel.path === 'pending') {
      t.report.channel.path = t.result.stopped ? 'stopped' : 'error';
      if (!t.result.stopped) t.report.channel.incomplete = t.result.failed = true;
    }
    clearTimeout(lateTimer);
    lateTimer = setTimeout(() => {
      if (t === active()) review(t);
    }, 100);
  }
  function onStop(id) {
    // 酒馆助手取消并行分析时带请求编号。酒馆的手动停止无参数，仍立即生效。
    if (variableRequests.has(id) && Date.now() - variableRequests.get(id).at < 600000) return;
    stoppedTicket = tick;
    semantic.cancel('query');
    HeminiToolBody?.clear();
    retry.cancel();
    stream.clear();
    stage = null;
    clearTimeout(continueTimer);
    const t = active();
    if (!t) return;
    t.retryChecked = true;
    if (t.report.channel.path === 'pending') t.report.channel.path = 'stopped';
    if (t.result.ended && !t.authorized) return;
    t.result.stopped = true; t.result.ended = true; t.authorized = false;
    review(t);
  }
  function invalidate(id) {
    semantic.cancel('query');
    HeminiScenes.clear();
    if (!scope) return;
    stream.clear();
    clearTimeout(continueTimer);
    const chat = scope.chat;
    const from = Number.isInteger(id) && id >= 0 ? id : 0;
    const anchor = chat[from]?.is_user ? from : Math.max(0, lastUser(chat, from));
    for (const floor of ledger.keys()) if (floor >= anchor) ledger.delete(floor);
    if (current && current.floor >= anchor) {
      current.authorized = false; current.baselineExpired = true;
      if (current.reply || from <= current.floor) current = null;
    }
    for (const r of records) clearPreview(r);
    previous = null; streak = 0;
    refresh();
  }
  function start() {
    if (started || !enabled || runtimeDisposed) return;
    const ctx = ctxNow();
    if (!ctx?.eventSource || !ctx.eventTypes) return;
    started = true;
    HeminiToolBody?.retireLegacy?.(ctx);
    try { canRepair = HeminiDisplay.install(ctx, () => enabled && config.formatRepair); }
    catch { canRepair = false; }
    try { summaryEngine.syncInjection(config); } catch { skipped++; }
    if (!ctx.promptManager) void adapter.loadStOpenAi().then(m => { if (enabled && !runtimeDisposed) moduleST = m; }).catch(() => {});
    listen(ctx, 'GENERATION_STARTED', onStart);
    listenEvent(ctx, 'js_generation_requested', rememberVariableRequest);
    listenEvent(ctx, 'js_generation_ended', (_, id) => variableRequests.delete(id));
    if (!ctx.eventTypes.GENERATION_STARTED) listen(ctx, 'GENERATION_AFTER_COMMANDS', onStart);
    listen(ctx, 'WORLDINFO_ENTRIES_LOADED', onWorldLoaded);
    listen(ctx, 'WORLD_INFO_ACTIVATED', onWorld);
    listen(ctx, 'CHAT_COMPLETION_PROMPT_READY', onPrompt);
    listen(ctx, 'GENERATE_AFTER_DATA', onAfter);
    listen(ctx, 'CHAT_COMPLETION_SETTINGS_READY', onSettingsReady);
    listen(ctx, 'STREAM_TOKEN_RECEIVED', onStream);
    listenEvent(ctx, mvuBeforeWrite, onMvuWrite);
    listen(ctx, 'MESSAGE_RECEIVED', (i, type) => onMessage(i, type, false));
    listen(ctx, 'CHARACTER_MESSAGE_RENDERED', (i, type) => onMessage(i, type, true));
    listen(ctx, 'GENERATION_STOPPED', onStop);
    listen(ctx, 'GENERATION_ENDED', onEnd);
    listen(ctx, 'TOOL_CALLS_PERFORMED', () => {
      const t = active(); if (t) { t.result.tool = true; t.authorized = false; review(t); }
    });
    for (const ev of ['MESSAGE_DELETED', 'MESSAGE_EDITED', 'MESSAGE_UPDATED', 'MESSAGE_SWIPED', 'MESSAGE_SWIPE_DELETED'])
      listen(ctx, ev, id => {
        if (ev==='MESSAGE_UPDATED') { try { noteVariableWrite(id); } catch {} }
        retry.invalidate(ev, id); invalidate(id);
      });
    listenEvent(ctx, ctx.eventTypes.CHAT_CHANGED, () => reset(true), true);
    listen(ctx, 'OAI_PRESET_CHANGED_AFTER', () => { modelUI.close(); reset(); });
    for (const ev of ['MAIN_API_CHANGED', 'CHATCOMPLETION_SOURCE_CHANGED']) listen(ctx, ev, stream.clear);
  }
  function action(name, arg) {
    if (name === 'enableCalling') {
      return heminiCalling.enable().then(ok => {
        if (!runtimeDisposed) notifyPanelToast(ok ? '当前预设已开启函数调用。' : '未能确认保存，请检查酒馆的「启用函数调用」。', !ok);
      });
    }
    if (name === 'mode') setConfig({ mode: arg });
    else if (name === 'memory') setConfig({ memory: arg });
    else if (name === 'models') modelUI.open();
    else if (name === 'clean') setConfig({ clean: arg });
    else if (name === 'reset') { reanchor(); anchorPending = true; refresh(); }
    else if (name === 'defaults') { reset(); setConfig(DEFAULT); }
    else if (name === 'capture') {
      capture = !capture && config.mode !== 'off';
      for (const r of records) clearPreview(r);
      refresh();
    } else if (name === 'flag' && Object.hasOwn(config, arg) && typeof config[arg] === 'boolean') setConfig({ [arg]: !config[arg] });
    else if (name === 'summary') { ui.close(); summaryEngine.openModal(); }
    else if (name === 'open') ui.open(arg);
  }
  function snapshot(brief = false) {
    return JSON.parse(JSON.stringify({ config, canRepair, capture, skipped, isolation, anchorPending, records: brief ? records.slice(0, 1).map(r => ({
        result: { classification: r.result.classification }, channel: r.channel, retry: r.retry, lcp: r.lcp })) : records, ledgerSize: ledger.size,
      connected: !!ctxNow()?.eventTypes?.CHAT_COMPLETION_SETTINGS_READY }));
  }
  const api = { start, action, snapshot, setConfig, reanchor, offerContext, reportTransport, reportUsage,
    getConfig: () => ({ ...config }), renderSection: ui.section,
    open: tab => ui.open(tab), close: () => ui.close(), closeModels:()=>modelUI.close() };
  ui.connect(api);
  cleanupFns.push(() => {
    enabled = false; reset(true); ui.close();
    clearTimeout(refreshTimer); clearTimeout(lateTimer); clearTimeout(continueTimer);
    runtimeHandle.registerProtocol(null);
  });
  return api;
})();
runtimeHandle.registerProtocol(protocolEngine);
try { protocolEngine.start(); } catch { /* 缺少原生事件接口时保持原生发送 */ }

return runtimeHandle;
}
