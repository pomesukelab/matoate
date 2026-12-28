# スマホと PC の足もとの草（part_grass.js。VR と同じ草を、ふつうの光と影で描く）。画質「低」のスマホでは描かない
r("let WX='clear',groundMesh=null,psFn=null;","let WX='clear',groundMesh=null,psFn=null,gsFn=null;")
r("ptlBuild();ruWarm();","ptlBuild();ruWarm();if(gsFn&&!VR.on)gsFn();")
r("fitShadow();twFrame();twTerr();","fitShadow();twFrame();twTerr();if(gsFn&&!VR.on)gsFrame(true,true);")
