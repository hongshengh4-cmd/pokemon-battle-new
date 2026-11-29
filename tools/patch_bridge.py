#!/usr/bin/env python3
"""关都旅记 · 队伍 / 仓库面板（bridge.js）排版修复

用法： python3 patch_bridge.py <原 bridge.js> <输出 bridge.js>
只做精确字符串替换；任何一处对不上就报错退出，不会写出半成品。
"""
import sys

src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf8').read()
n0 = len(s)
MARK = '/* pkx-panel-fix p1 */'
if MARK in s:
    sys.exit('这个文件已经打过面板排版补丁了')


def rep(old, new, count=1):
    global s
    c = s.count(old)
    if c != count:
        sys.exit('对不上（应有 %d 处，实际 %d 处）：%s' % (count, c, old[:90]))
    s = s.replace(old, new)


# ---------------------------------------------------------------- 1. 队伍卡片：名字长时内容顶出卡片
# 原因：卡片写了固定的 min-height（电脑 104px / 手机 82px）。队伍列表一旦比面板里分给它的高度还高（手机上放两排就超了），
# 网格的每一行就只按卡片的 min-height 来定，不看卡片里实际有多少内容。名字一换行，等级、血条、状态就被挤出卡片、压到下一张卡上。
# 改成每一行按内容定高（最矮仍是 min-height），卡片会跟着内容长高；同时不再把文字区设成 overflow:hidden。
rep("#pkm-kanto-panel .party-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-content:start}",
    MARK + "\n#pkm-kanto-panel .party-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:max-content;gap:8px;align-content:start}")
rep("#pkm-kanto-panel .mon-meta{min-width:0;overflow:hidden}",
    "#pkm-kanto-panel .mon-meta{min-width:0;overflow:visible}")
rep("#pkm-kanto-panel .status-line{margin-top:3px;color:#b85657;font-size:8px;min-height:10px}",
    "#pkm-kanto-panel .status-line{margin-top:3px;color:#b85657;font-size:8px;min-height:10px;overflow-wrap:anywhere}")

# 名字给右上角“设首发”按钮让位：原来整块标题右边都空出 34px，名字只剩一半宽度，五个字就要换行。
# 改成只有第一行让位（右浮动的占位块），从第二行起用整行宽度；标签跟在名字后面，放不下再换行。
rep("#pkm-kanto-panel .mon-title{display:flex;align-items:center;gap:4px;flex-wrap:wrap;padding-right:34px}\n"
    "#pkm-kanto-panel .mon-title b{font-size:11px;color:#342f31;overflow-wrap:anywhere}\n"
    "#pkm-kanto-panel .tag{padding:2px 5px;border-radius:5px;background:#f3e5de;color:#886057;font-size:8px;white-space:nowrap}",
    "#pkm-kanto-panel .mon-title{display:block;line-height:16px;overflow-wrap:anywhere;word-break:break-word}\n"
    "#pkm-kanto-panel .mon-title:before{content:\"\";float:right;width:36px;height:14px}\n"
    "#pkm-kanto-panel .mon-title:after{content:\"\";display:block;clear:both}\n"
    "#pkm-kanto-panel .mon-title b{font-size:11px;color:#342f31;overflow-wrap:anywhere;vertical-align:middle}\n"
    "#pkm-kanto-panel .mon-title b:after{content:\" \"}\n"
    "@supports (-moz-appearance:none){#pkm-kanto-panel .mon-title b{word-break:break-all}}\n"
    "#pkm-kanto-panel .mon-title .tag{display:inline-block;line-height:1.2;margin:1px 4px 1px 0;vertical-align:middle}\n"
    "#pkm-kanto-panel .tag{padding:2px 5px;border-radius:5px;background:#f3e5de;color:#886057;font-size:8px;white-space:nowrap}")
# 手机上按钮更小，占位也跟着小一点
rep(" #pkm-kanto-panel .tiny-action{font-size:7px;padding:3px 4px}\n",
    " #pkm-kanto-panel .tiny-action{font-size:7px;padding:3px 4px}\n"
    " #pkm-kanto-panel .mon-title:before{width:30px;height:13px}\n")

# ---------------------------------------------------------------- 2. 仓库格子：瘦高的立绘（刺龙王、哈克龙、大岩蛇…）把格子撑高
# 原因：图片写的是 width:78%;height:78%，但格子的高度本身要靠内容来定，百分比高度无从算起，浏览器就按图片原比例来：
# 宽度占 78%，高度按 46×97 这种瘦高比例放大，比格子还高，格子被撑开、压到下一排。
# 改成绝对定位（格子本来就是 position:relative），图片不再参与格子的尺寸计算，永远缩在格子里居中。
rep("#pkm-kanto-panel .box-cell img{width:78%;height:78%;object-fit:contain;image-rendering:auto}",
    "#pkm-kanto-panel .box-cell img{position:absolute;left:11%;top:11%;width:78%;height:78%;max-width:none;max-height:none;margin:0;object-fit:contain;image-rendering:auto}\n"
    "@supports not (aspect-ratio:1/1){#pkm-kanto-panel .box-cell{min-height:50px}}")

# 仓库的行高原来写死成 minmax(50px,1fr)：面板里分给仓库的高度不够时每排只有 50px，
# 而格子是按宽度定的正方形；格子比 50px 宽（平板、横屏、大屏手机）时，上一排就压到下一排上。
# 改成行高跟着格子走，放不下的部分在仓库区域内滚动（原来就是可滚动的）。
rep("#pkm-kanto-panel.pkm-panel-compact .storage-grid{grid-template-columns:repeat(6,minmax(0,1fr))!important;grid-auto-rows:minmax(50px,1fr)}",
    "#pkm-kanto-panel.pkm-panel-compact .storage-grid{grid-template-columns:repeat(6,minmax(0,1fr))!important;grid-auto-rows:minmax(50px,1fr)}\n"
    "#pkm-kanto-panel .storage-grid,#pkm-kanto-panel.pkm-panel-compact .storage-grid{grid-auto-rows:max-content!important}\n"
    "#pkm-kanto-panel.pkm-panel-compact .storage-grid{grid-template-columns:repeat(auto-fill,minmax(min(60px,calc((100% - 20px)/6 - .5px)),1fr))!important}")
# ↑ 紧凑模式原来固定 6 列：手机上不变（仍是 6 列）；平板 / 横屏时仓库区很宽，6 列的格子有 110px 以上，一屏只看得到一两排，
#   改成格子最宽约 60px、自动多排几列（不支持 min() 的旧浏览器会忽略这一条，保持 6 列）。

open(dst, 'w', encoding='utf8').write(s)
print('ok %d -> %d' % (n0, len(s)))
