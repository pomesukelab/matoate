# Open JTalk の音声エンジン（HTS Engine）を、中の値まで使えるようにする小さなつなぎ
#   文 → ラベル → 状態の列（長さ、高さ、声の形）→ 値を変える → 音。声の形（mgc 35 次、α .55、48kHz）と高さが、分析をはさまずに、そのまま取れる
import ctypes as C,glob,os,numpy as np,pyopenjtalk
_d=os.path.dirname(pyopenjtalk.__file__);_so=glob.glob(_d+'/htsengine*.so')[0];L=C.CDLL(_so);VOICE=_d+'/htsvoice/mei_normal.htsvoice'
_P=C.c_void_p;_z=C.c_size_t;_f=C.c_double
def _s(n,r,*a):g=getattr(L,n);g.restype=r;g.argtypes=a;return g
_s('HTS_Engine_initialize',None,_P);_s('HTS_Engine_load',C.c_char,_P,C.POINTER(C.c_char_p),_z)
for n in('generate_parameter_sequence','generate_sample_sequence'):_s('HTS_Engine_'+n,C.c_char,_P)
_s('HTS_Engine_generate_state_sequence_from_strings',C.c_char,_P,C.POINTER(C.c_char_p),_z)
_s('HTS_Engine_refresh',None,_P);_s('HTS_Engine_get_total_state',_z,_P);_s('HTS_Engine_get_state_duration',_z,_P,_z);_s('HTS_Engine_get_total_frame',_z,_P);_s('HTS_Engine_get_nsamples',_z,_P)
_s('HTS_Engine_get_state_mean',_f,_P,_z,_z,_z);_s('HTS_Engine_set_state_mean',None,_P,_z,_z,_z,_f);_s('HTS_Engine_get_generated_parameter',_f,_P,_z,_z,_z);_s('HTS_Engine_get_generated_speech',_f,_P,_z)
for n in('set_speed','set_alpha','set_beta','add_half_tone'):_s('HTS_Engine_'+n,None,_P,_f)
for n in('set_gv_weight','set_msd_threshold'):_s('HTS_Engine_'+n,None,_P,_z,_f)
_s('HTS_Engine_get_nstate',_z,_P)
class Eng:
    def __init__(s,voice=VOICE):
        s.b=C.create_string_buffer(16384);s.e=C.cast(s.b,_P);L.HTS_Engine_initialize(s.e);a=(C.c_char_p*1)(voice.encode());assert ord(L.HTS_Engine_load(s.e,a,1)),'読めない';s.ns=L.HTS_Engine_get_nstate(s.e)
    def state(s,lab,speed=1.,gv=(1.,1.)):
        L.HTS_Engine_refresh(s.e);L.HTS_Engine_set_speed(s.e,speed);L.HTS_Engine_set_gv_weight(s.e,0,gv[0]);L.HTS_Engine_set_gv_weight(s.e,1,gv[1])
        a=(C.c_char_p*len(lab))(*[x.encode() for x in lab]);assert ord(L.HTS_Engine_generate_state_sequence_from_strings(s.e,a,len(lab)))
        n=L.HTS_Engine_get_total_state(s.e);s.dur=np.array([L.HTS_Engine_get_state_duration(s.e,i) for i in range(n)]).reshape(len(lab),s.ns);return s.dur
    def param(s):
        assert ord(L.HTS_Engine_generate_parameter_sequence(s.e));assert ord(L.HTS_Engine_generate_sample_sequence(s.e));s.T=L.HTS_Engine_get_total_frame(s.e);return s.T
    def get(s,st,nv):g=L.HTS_Engine_get_generated_parameter;return np.array([[g(s.e,st,t,v) for v in range(nv)] for t in range(s.T)])
    def wave(s):
        n=L.HTS_Engine_get_nsamples(s.e);g=L.HTS_Engine_get_generated_speech;return np.fromiter((g(s.e,i) for i in range(n)),np.float64,n)/32768.
def phon(lab):return [x.split('-',1)[1].split('+',1)[0] for x in lab]
if __name__=='__main__':
    import time
    t=time.time();lab=pyopenjtalk.extract_fullcontext('街が、消えています。灯りが、一つもありません。');E=Eng();d=E.state(lab);T=E.param();c=E.get(0,35);f=E.get(1,1);print(phon(lab),d.sum(1),T,c.shape,c[60,:5],np.exp(f[60:64,0]),'%.2f秒'%(time.time()-t));w=E.wave();print(len(w),np.abs(w).max(),'%.2f秒'%(time.time()-t))
