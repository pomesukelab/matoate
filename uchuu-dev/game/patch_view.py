# スマホと PC の画面の形と、カメラの寄り。patch.py の最後に読み込む（VR は別のカメラなので関係ない）
# ---- 題字の画面が使う setViewOffset(1,1,…) は、カメラの縦横の比を 1 に書きかえる。そのままだと、作戦に入っても絵が横に伸びたままになる（iPhone の横向きで約 2.2 倍）ので、すぐ画面の比に戻す
r("if(ox||oy)camera.setViewOffset(1,1,ox,oy,1,1);else camera.clearViewOffset();}}","if(ox||oy)camera.setViewOffset(1,1,ox,oy,1,1);else camera.clearViewOffset();const z=viewSize();camera.aspect=z[0]/z[1];camera.updateProjectionMatrix();}}")
# ---- 歩いているとき：前は 11.5m 後ろの 3.4m 上から、上下 64 度。人が小さく見えるので、近づけて、少し望遠にする。全身が画面に入る高さにする。車両は、車体の後ろまで入るように広めにする
r("G.zoom?3.0:11.5,side=VEH.cur?0:G.zoom?.9:1.1,lift=VEH.cur?vkD(VEH.cur).cam[1]:G.zoom?.4:3.4;","G.zoom?3.0:8.2,side=VEH.cur?0:G.zoom?.9:1.0,lift=VEH.cur?vkD(VEH.cur).cam[1]:G.zoom?.4:1.7;")
r("clamp(Math.max(64,minV),64,96);if(Math.abs(camera.fov-fov)>.1)","clamp(Math.max(VEH.cur?66:58,minV),58,84);if(Math.abs(camera.fov-fov)>.1)") # 縦向きでも、人が小さくなりすぎないように 84 度まで
# ---- 一人称で歩いているとき：前は上下 70 度。横に伸びなくなった分、敵が細く小さく見えるので、少し望遠にする（車両の一人称は、まわりが見えるように 70 度のまま）
r("W.st[W.cur].zoomFov)||40):clamp(Math.max(70,minV),70,96);","W.st[W.cur].zoomFov)||40):clamp(Math.max(62,minV),62,96);")
# ---- 計算のこわれた点（数にならない値）が 1 つでもあると、にじむ光の計算で広がって、白い大きな玉が 1 コマだけ光る（止まっている車両の機銃が遠くにあるとき、数百コマに 1 回くらい）。にじむ光には入れず、その点はまわりの色で埋める
# 0 より小さい点も同じ：にじむ光の 1 回めは、明るさで割る重み 1/(1+明るさ) を使うので、明るさが -1 の近くだと答えがとても大きくなり、黒いふちの白い玉になる（PC だけ。なめらかにする描き方 MSAA は、細い面のふちで、点ごとの値が 0〜1 の外へ出ることがある）。明るさの上限（65504）にはり付いた点も同じ扱い：2e4 は、絵に出てくる明るさ（ほとんど 100 まで）よりずっと大きい
r("vec3 S(vec2 o){return min(texture2D(t,vUv+o*px).rgb,vec3(3e3));}float kw","vec3 S(vec2 o){vec3 c=texture2D(t,vUv+o*px).rgb;return c.r+c.g+c.b<2e4?clamp(c,vec3(0.),vec3(3e3)):vec3(0.);}float kw")
r("texture2D(tC,uv+o).b);\n if(texture2D(tD,uv).x<.99999)","texture2D(tC,uv+o).b);\n col=col.r+col.g+col.b<2e4&&min(col.r,min(col.g,col.b))>-.01?col:texture2D(tB,uv).rgb/${TQ.bl.toFixed(1)};\n if(texture2D(tD,uv).x<.99999)")
