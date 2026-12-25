from neu import *; from pocket_tts import TTSModel; m = TTSModel.load_model()
for v in ('bill_boerst', 'caro_davy', 'peter_yearsley', 'stuart_bell', 'javert', 'marius'):
    try: st = m.get_state_for_audio_prompt(v); bau('po_'+v, lambda t: (m.generate_audio(st, t).numpy(), m.sample_rate))
    except Exception as e: print(v, repr(e)[:300])
