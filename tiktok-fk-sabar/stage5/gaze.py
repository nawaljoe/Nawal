import numpy as np, cv2, json, sys
import mediapipe as mp
from mediapipe.tasks import python as mpp
from mediapipe.tasks.python import vision
opt=vision.FaceLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path='/tmp/fl.task'),output_face_blendshapes=True,output_facial_transformation_matrixes=True,num_faces=1,running_mode=vision.RunningMode.IMAGE)
fl=vision.FaceLandmarker.create_from_options(opt)
cap=cv2.VideoCapture('/tmp/ust/1203.mp4'); fps=cap.get(5); step=3
res=[]; i=0
while True:
    ok,f=cap.read()
    if not ok: break
    if i%step==0:
        c=f[500:1250,150:950]; c=cv2.cvtColor(c,cv2.COLOR_BGR2RGB)
        r=fl.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(c)))
        if r.face_blendshapes:
            b={x.category_name:x.score for x in r.face_blendshapes[0]}
            M=np.array(r.facial_transformation_matrixes[0]); pitch=float(np.degrees(np.arcsin(-M[2,1]))) if abs(M[2,1])<=1 else 0
            res.append((i/fps,(b['eyeLookDownLeft']+b['eyeLookDownRight'])/2,(b['eyeBlinkLeft']+b['eyeBlinkRight'])/2,pitch))
        else: res.append((i/fps,None,None,None))
    i+=1
json.dump(res,open('gaze.json','w'))
print(len(res))
