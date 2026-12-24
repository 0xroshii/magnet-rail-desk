#!/usr/bin/env python3
"""Generate the portable HSK 1 grammar track from the canonical vocabulary manifest."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = Path('/Users/lucy/Obsidian/AI Company Brain/Plans/Mandarin/hsk1-master-map.json')
GROUPS = [
    ('bp_pronouns', 'Pronouns', '代词', 'Subject + action', 'Pronouns identify who acts; 们 pluralizes people, not objects.'),
    ('bp_demonstratives_locations', 'Demonstratives & Locations', '指示与方位', 'Subject + place / demonstrative + predicate', '这 and 那 point near/far; 哪 asks which. 在 marks location before the place.'),
    ('bp_particles_classifiers_adverbs', 'Particles, Classifiers & Adverbs', '助词、量词与副词', 'Subject + adverb + verb + object / particle', 'Particles change a sentence’s mood; classifiers sit between number and noun.'),
    ('bp_time_of_day', 'Time of Day', '时间', 'Time + subject + action', 'Put time before the action; 早上, 上午, 中午, 下午, 晚上 divide the day.'),
    ('bp_core_verbs_modals', 'Core Verbs & Modals', '动词与情态', 'Subject + modal + verb / verb + object', 'Modals precede verbs; result verbs such as 看见 express a completed perception.'),
]
# Prefix and ending are short, complete sentence frames. The target remains its own selectable tile.
FRAMES = {
    'bp_pronouns': ('', '来了', 'lái le'),
    'bp_demonstratives_locations': ('我在', '这里', 'zhèli'),
    'bp_particles_classifiers_adverbs': ('我', '看书', 'kàn shū'),
    'bp_time_of_day': ('', '我看书', 'wǒ kàn shū'),
    'bp_core_verbs_modals': ('我', '书', 'shū'),
}
# Target-specific sentence frames: (prefix Hanzi, prefix pinyin, ending Hanzi, ending pinyin, English sentence).
SPECIAL = {
    '们': ('我', 'wǒ', '来了', 'lái le', 'We have arrived.'),
    '你': ('', '', '来了', 'lái le', 'You have arrived.'),
    '你们': ('', '', '来了', 'lái le', 'You (all) have arrived.'),
    '您': ('', '', '来了', 'lái le', 'You (polite) have arrived.'),
    '他': ('', '', '来了', 'lái le', 'He has arrived.'),
    '她': ('', '', '来了', 'lái le', 'She has arrived.'),
    '他们': ('', '', '来了', 'lái le', 'They have arrived.'),
    '她们': ('', '', '来了', 'lái le', 'They (women) have arrived.'),
    '我': ('', '', '来了', 'lái le', 'I have arrived.'),
    '我们': ('', '', '来了', 'lái le', 'We have arrived.'),
    '白天': ('', '', '我看书', 'wǒ kàn shū', 'I read during the day.'),
    '早上': ('', '', '我看书', 'wǒ kàn shū', 'I read early in the morning.'),
    '上午': ('', '', '我看书', 'wǒ kàn shū', 'I read in the morning.'),
    '中午': ('', '', '我看书', 'wǒ kàn shū', 'I read at noon.'),
    '下午': ('', '', '我看书', 'wǒ kàn shū', 'I read in the afternoon.'),
    '晚上': ('', '', '我看书', 'wǒ kàn shū', 'I read in the evening.'),
    '它': ('', '', '在这里', 'zài zhèli', 'It is here.'),
    '它们': ('', '', '在这里', 'zài zhèli', 'They (things) are here.'),
    '这': ('', '', '是书', 'shì shū', 'This is a book.'),
    '那': ('', '', '是书', 'shì shū', 'That is a book.'),
    '哪': ('', '', '是你的', 'shì nǐ de', 'Which one is yours?'),
    '哪个': ('', '', '是你的', 'shì nǐ de', 'Which one is yours?'),
    '哪里': ('你在', 'nǐ zài', '？', '', 'Where are you?'),
    '哪儿': ('你在', 'nǐ zài', '？', '', 'Where are you?'),
    '哪些': ('', '', '是你的书', 'shì nǐ de shū', 'Which ones are your books?'),
    '上': ('书在桌子', 'shū zài zhuōzi', '。', '', 'The book is on the table.'),
    '下': ('书在桌子', 'shū zài zhuōzi', '。', '', 'The book is under the table.'),
    '前': ('我在你', 'wǒ zài nǐ', '面', 'miàn', 'I am in front of you.'),
    '后': ('我在你', 'wǒ zài nǐ', '面', 'miàn', 'I am behind you.'),
    '里': ('我在房间', 'wǒ zài fángjiān', '。', '', 'I am inside the room.'),
    '外': ('我在门', 'wǒ zài mén', '。', '', 'I am outside the door.'),
    '外边': ('我在', 'wǒ zài', '。', '', 'I am outside.'),
    '边': ('我在那', 'wǒ zài nà', '。', '', 'I am over there.'),
    '在': ('我', 'wǒ', '这里', 'zhèli', 'I am here.'),
    '这边': ('我在', 'wǒ zài', '。', '', 'I am on this side.'),
    '那边': ('我在', 'wǒ zài', '。', '', 'I am on that side.'),
    '这里': ('我在', 'wǒ zài', '。', '', 'I am here.'),
    '这儿': ('我在', 'wǒ zài', '。', '', 'I am here.'),
    '那里': ('我在', 'wǒ zài', '。', '', 'I am there.'),
    '那儿': ('我在', 'wǒ zài', '。', '', 'I am there.'),
    '这个': ('', '', '是我的', 'shì wǒ de', 'This one is mine.'),
    '那个': ('', '', '是我的', 'shì wǒ de', 'That one is mine.'),
    '这些': ('', '', '是我的书', 'shì wǒ de shū', 'These are my books.'),
    '那些': ('', '', '是我的书', 'shì wǒ de shū', 'Those are my books.'),
    '的': ('这本书是我', 'zhè běn shū shì wǒ', '。', '', 'This book is mine.'),
    '了': ('我看书', 'wǒ kàn shū', '。', '', 'I read the book (completed).'),
    '吗': ('你看书', 'nǐ kàn shū', '？', '', 'Do you read books?'),
    '呢': ('我看书，你', 'wǒ kàn shū, nǐ', '？', '', 'I read books; and you?'),
    '吧': ('我们走', 'wǒmen zǒu', '。', '', 'Let’s go.'),
    '个': ('我有一', 'wǒ yǒu yí', '苹果', 'píngguǒ', 'I have an apple.'),
    '本': ('我有一', 'wǒ yǒu yì', '书', 'shū', 'I have a book.'),
    '件': ('我有一', 'wǒ yǒu yí', '衣服', 'yīfu', 'I have an item of clothing.'),
    '只': ('我有一', 'wǒ yǒu yì', '猫', 'māo', 'I have a cat.'),
    '些': ('我有一', 'wǒ yǒu yì', '书', 'shū', 'I have some books.'),
    '一些': ('我有', 'wǒ yǒu', '书', 'shū', 'I have some books.'),
    '有些': ('', '', '书很好', 'shū hěn hǎo', 'Some books are good.'),
    '有的': ('', '', '书很好', 'shū hěn hǎo', 'Some of the books are good.'),
    '和': ('我', 'wǒ', '你看书', 'nǐ kàn shū', 'You and I read books.'),
    '不': ('我', 'wǒ', '看书', 'kàn shū', 'I do not read books.'),
    '不要': ('我', 'wǒ', '看书', 'kàn shū', 'I do not want to read books.'),
    '没有': ('我', 'wǒ', '书', 'shū', 'I do not have a book.'),
    '很': ('这本书', 'zhè běn shū', '好', 'hǎo', 'This book is good.'),
    '非常': ('这本书', 'zhè běn shū', '好', 'hǎo', 'This book is very good.'),
    '太': ('这本书', 'zhè běn shū', '好了', 'hǎo le', 'This book is so good!'),
    '都': ('我们', 'wǒmen', '看书', 'kàn shū', 'We all read books.'),
    '也': ('我', 'wǒ', '看书', 'kàn shū', 'I also read books.'),
    '还': ('我', 'wǒ', '看书', 'kàn shū', 'I am still reading.'),
    '再': ('我', 'wǒ', '看一次', 'kàn yí cì', 'I will read it once more.'),
    '正在': ('我', 'wǒ', '看书', 'kàn shū', 'I am reading now.'),
    '一下': ('你看', 'nǐ kàn', '。', '', 'Take a quick look.'),
    '一点儿': ('我有', 'wǒ yǒu', '时间', 'shíjiān', 'I have a little time.'),
    '有点儿': ('我', 'wǒ', '累', 'lèi', 'I am a little tired.'),
    '现在': ('', '', '我看书', 'wǒ kàn shū', 'I read now.'),
    '时候': ('你来的', 'nǐ lái de', '，我在这里', 'wǒ zài zhèli', 'When you came, I was here.'),
    '时间': ('我有', 'wǒ yǒu', '。', '', 'I have time.'),
    '是': ('我', 'wǒ', '学生', 'xuésheng', 'I am a student.'),
    '有': ('我', 'wǒ', '书', 'shū', 'I have a book.'),
    '会': ('我', 'wǒ', '说话', 'shuōhuà', 'I can speak.'),
    '能': ('我', 'wǒ', '来', 'lái', 'I am able to come.'),
    '可以': ('我', 'wǒ', '看书', 'kàn shū', 'I may read books.'),
    '要': ('我', 'wǒ', '看书', 'kàn shū', 'I want to read.'),
    '想': ('我', 'wǒ', '回家', 'huí jiā', 'I want to go home.'),
    '觉得': ('我', 'wǒ', '很好', 'hěn hǎo', 'I feel good.'),
    '喜欢': ('我', 'wǒ', '看书', 'kàn shū', 'I like reading.'),
    '爱': ('我', 'wǒ', '你', 'nǐ', 'I love you.'),
    '去': ('我', 'wǒ', '学校', 'xuéxiào', 'I go to school.'),
    '来': ('你', 'nǐ', '这里', 'zhèli', 'You come here.'),
    '回': ('我', 'wǒ', '家', 'jiā', 'I go home.'),
    '到': ('我', 'wǒ', '家了', 'jiā le', 'I arrived home.'),
    '住': ('我', 'wǒ', '在这里', 'zài zhèli', 'I live here.'),
    '给': ('我', 'wǒ', '你一本书', 'nǐ yì běn shū', 'I give you a book.'),
    '做': ('我', 'wǒ', '饭', 'fàn', 'I cook.'),
    '看': ('我', 'wǒ', '书', 'shū', 'I read books.'),
    '看见': ('我', 'wǒ', '你了', 'nǐ le', 'I saw you.'),
    '听见': ('我', 'wǒ', '你了', 'nǐ le', 'I heard you.'),
    '说': ('我', 'wǒ', '汉语', 'Hànyǔ', 'I speak Chinese.'),
    '说话': ('我在', 'wǒ zài', '。', '', 'I am talking.'),
    '问': ('我', 'wǒ', '你', 'nǐ', 'I ask you.'),
    '知道': ('我', 'wǒ', '了', 'le', 'I know now.'),
    '认识': ('我', 'wǒ', '你', 'nǐ', 'I know you.'),
    '学': ('我', 'wǒ', '汉语', 'Hànyǔ', 'I study Chinese.'),
    '学习': ('我', 'wǒ', '汉语', 'Hànyǔ', 'I study Chinese.'),
    '找': ('我', 'wǒ', '书', 'shū', 'I look for the book.'),
    '见': ('我们明天', 'wǒmen míngtiān', '。', '', 'See you tomorrow.'),
    '睡': ('我', 'wǒ', '了', 'le', 'I am going to sleep.'),
}


def main():
    words = [w for w in json.loads(MANIFEST.read_text())['words'] if w['primary_game'] == 'mandarin-blueprint']
    assert len(words) == 105
    result = []
    for group, *rest in GROUPS:
        for w in (x for x in words if x['sub_group'] == group):
            hanzi = w['native']
            if hanzi in SPECIAL:
                prefix, prefix_py, tail, tail_py, sentence = SPECIAL[hanzi]
            else:
                prefix, tail, tail_py = FRAMES[group]
                prefix_py = '' if not prefix else 'wǒ'
                sentence = f"{w['english'].capitalize()} — {prefix}{hanzi}{tail}"
            result.append(dict(hanzi=hanzi, pinyin=w['pinyin'], en=w['english'], group=group,
                               prefix=prefix, prefixPy=prefix_py, tail=tail, tailPy=tail_py, fullEn=sentence))
    assert len({x['hanzi'] for x in result}) == 105
    # English must be a finished sentence, never a "gloss — 汉字" placeholder.
    unfinished = [x['hanzi'] for x in result if ' — ' in x['fullEn'] or any('\u4e00' <= c <= '\u9fff' for c in x['fullEn'])]
    assert not unfinished, unfinished
    path = ROOT / 'hsk1-data.js'
    path.write_text('// Generated by scripts/generate_hsk1.py from the canonical HSK 1 map.\nwindow.HSK1_TRACK = ' +
                    json.dumps({'groups': GROUPS, 'words': result}, ensure_ascii=False, indent=2) + ';\n')
    print(f'Generated {path}: {len(result)} words across {len(GROUPS)} themes')


if __name__ == '__main__':
    main()
