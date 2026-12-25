# 3D draft: भाग 1, scene 3 से 11

करीब 3 मिनट, 16:9, सादे आकार। सिर्फ़ camera, movement और timing तय करने के लिए।

    npm install
    node render.js                 # draft.mp4 (Playwright और FFmpeg चाहिए)
    CAMS=1 node render.js          # cameras.mp4: हर shot में camera कहाँ है
    HOUSE=1 node render.js         # house.mp4: घर चारों तरफ़ से, गैप, और हर इंसान का रंग
    LANE=1 node render.js          # lane.mp4: गली, एक जैसे घर, अलग रंग
    OPEN=1 node render.js          # opening.mp4: drone shot, दुकानें, नए घर, scooter पर delivery boy
    MINIMAP=1 OPEN=1 node render.js   # वही, कोने में camera की जगह वाला नक्शा
    node render.js stills 4,120    # frames/ में चुने हुए सेकंड की तस्वीरें
