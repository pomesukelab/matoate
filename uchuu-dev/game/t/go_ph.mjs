// スマホ同士で、部屋を作って出撃するところまで（すぐ終わる確認）
import {go} from './go.mjs';const {A,B,st}=C;await go(+(process.env.ML||0));console.log(JSON.stringify(await st(A)));console.log(JSON.stringify(await st(B)));
