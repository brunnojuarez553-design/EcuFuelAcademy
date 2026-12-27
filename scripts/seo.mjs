import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const pages=[
  {
    "route": "inicio",
    "path": "/",
    "name": "ECU Fuel Academy",
    "title": "ECU Fuel Academy | Cursos, diagramas y calibración automotriz",
    "description": "Capacitación técnica en línea, biblioteca de diagramas eléctricos, software automotriz y servicios de calibración."
  },
  {
    "route": "tienda",
    "path": "/tienda",
    "name": "Tienda",
    "title": "Equipamiento y software automotriz | ECU Fuel Academy",
    "description": "Explora herramientas, software de diagnóstico y recursos técnicos para electrónica automotriz."
  },
  {
    "route": "calibraciones",
    "path": "/calibraciones",
    "name": "Calibraciones",
    "title": "Servicios de calibración ECU | ECU Fuel Academy",
    "description": "Consulta soluciones de calibración para vehículos, compara potencia Stage 1 o solicita una solución personalizada."
  },
  {
    "route": "diagramas",
    "path": "/diagramas",
    "name": "Diagramas",
    "title": "Diagramas eléctricos automotrices | ECU Fuel Academy",
    "description": "Consulta diagramas eléctricos organizados por marca, modelo y año. Acceso gratuito con registro en ECU Fuel Academy."
  },
  {
    "route": "academia",
    "path": "/academia",
    "name": "Academia",
    "title": "Cursos de electrónica automotriz | ECU Fuel Academy",
    "description": "Formación en línea sobre calibración, diagnóstico, programación, transmisiones y osciloscopio automotriz."
  },
  {
    "route": "empresa",
    "path": "/nosotros",
    "name": "Nosotros",
    "title": "Sobre ECU Fuel Academy | ECU Fuel Academy",
    "description": "Conoce ECU Fuel Academy, plataforma de formación, tecnología y recursos para profesionales de electrónica automotriz."
  },
  {
    "route": "contacto",
    "path": "/contacto",
    "name": "Contacto",
    "title": "Contacto y soporte | ECU Fuel Academy",
    "description": "Comunícate con el equipo de ECU Fuel Academy para consultas sobre cursos, productos y servicios."
  },
  {
    "route": "curso/curso-dps-chevrolet",
    "path": "/academia/curso-dps-chevrolet",
    "slug": "curso-dps-chevrolet",
    "name": "DPS para Chevrolet",
    "title": "DPS para Chevrolet | Curso de electrónica automotriz | ECU Fuel Academy",
    "description": "Formación en línea sobre el software DPS aplicado a vehículos Chevrolet.",
    "modules": 1,
    "lessons": 5,
    "kind": "course",
    "topics": [
      "DPS Chevrolet - Curso completo"
    ],
    "duration": null,
    "image": "https://ecufuelacademy.com/assets/courses/dps-chevrolet.webp",
    "summary": "Formación para técnicos interesados en el software DPS de Chevrolet y los procesos de programación electrónica. Consulta el programa y los requisitos de acceso antes de inscribirte."
  },
  {
    "route": "curso/curso-forscan",
    "path": "/academia/curso-forscan",
    "slug": "curso-forscan",
    "name": "FORScan",
    "title": "Curso FORScan online de diagnóstico automotriz | ECU Fuel Academy",
    "description": "Capacitación sobre el uso de FORScan en diagnóstico y electrónica automotriz.",
    "modules": 1,
    "lessons": 16,
    "kind": "course",
    "topics": [
      "Curso FORScan"
    ],
    "duration": null,
    "image": "https://ecufuelacademy.com/assets/courses/forscan.webp",
    "summary": "Capacitación dirigida a profesionales que buscan familiarizarse con FORScan y el diagnóstico electrónico de vehículos compatibles."
  },
  {
    "route": "curso/curso-hp-tuners-principiantes",
    "path": "/academia/curso-hp-tuners-principiantes",
    "slug": "curso-hp-tuners-principiantes",
    "name": "HP Tuners para principiantes",
    "title": "HP Tuners para principiantes | Curso de electrónica automotriz | ECU Fuel Academy",
    "description": "Introducción a HP Tuners y a las herramientas de calibración automotriz.",
    "modules": 1,
    "lessons": 4,
    "kind": "course",
    "topics": [
      "HP Tuners inicial"
    ],
    "duration": 645,
    "image": "https://ecufuelacademy.com/assets/courses/hp-tuners-principiantes.webp",
    "summary": "Curso introductorio para quienes desean conocer el entorno HP Tuners y las herramientas utilizadas para analizar calibraciones automotrices."
  },
  {
    "route": "curso/curso-master-ford",
    "path": "/academia/curso-master-ford",
    "slug": "curso-master-ford",
    "name": "Master Ford",
    "title": "Master Ford | Curso de electrónica automotriz | ECU Fuel Academy",
    "description": "Formación técnica enfocada en vehículos Ford.",
    "modules": 1,
    "lessons": 12,
    "kind": "course",
    "topics": [
      "Master Ford - Programación"
    ],
    "duration": null,
    "image": "https://ecufuelacademy.com/assets/courses/master-ford.webp",
    "summary": "Formación técnica enfocada en programación y electrónica de vehículos Ford, organizada en un programa de capacitación en línea."
  },
  {
    "route": "curso/curso-osciloscopio",
    "path": "/academia/curso-osciloscopio",
    "slug": "curso-osciloscopio",
    "name": "Osciloscopio automotriz",
    "title": "Osciloscopio automotriz | Curso de electrónica automotriz | ECU Fuel Academy",
    "description": "Capacitación sobre el osciloscopio aplicado al diagnóstico y análisis de señales eléctricas automotrices.",
    "modules": 2,
    "lessons": 39,
    "kind": "course",
    "topics": [
      "Fundamentos del osciloscopio",
      "Software y señales"
    ],
    "duration": 480,
    "image": "https://ecufuelacademy.com/assets/courses/osciloscopio.webp",
    "summary": "Aprende los fundamentos del osciloscopio y el análisis de señales automotrices, una herramienta útil para el diagnóstico electrónico."
  },
  {
    "route": "curso/curso-transmisiones-4l60e-6l80e",
    "path": "/academia/curso-transmisiones-4l60e-6l80e",
    "slug": "curso-transmisiones-4l60e-6l80e",
    "name": "Transmisiones 4L60E y 6L80E",
    "title": "Transmisiones 4L60E y 6L80E | Curso de electrónica automotriz | ECU Fuel Academy",
    "description": "Formación técnica sobre transmisiones automáticas 4L60E y 6L80E.",
    "modules": 1,
    "lessons": 2,
    "kind": "course",
    "topics": [
      "Transmisiones GM 4L60E y 6L80E"
    ],
    "duration": 309,
    "image": "https://ecufuelacademy.com/assets/courses/transmisiones-4l60e-6l80e.webp",
    "summary": "Capacitación enfocada en las transmisiones automáticas GM 4L60E y 6L80E, dirigida a profesionales del diagnóstico y la reparación automotriz."
  },
  {
    "route": "curso/curso-winols",
    "path": "/academia/curso-winols",
    "slug": "curso-winols",
    "name": "WinOLS",
    "title": "Curso WinOLS online en español e inglés | ECU Fuel Academy",
    "description": "Formación en WinOLS, fundamentos de ECU, definición de mapas, registro de datos y ejercicios prácticos, en español e inglés.",
    "modules": 16,
    "lessons": 95,
    "kind": "course",
    "topics": [
      "EN · 1. Introduction",
      "EN · 2. WinOLS Tuning Basics",
      "EN · 3. OE ECU Basics",
      "EN · 4. WinOLS Practical Skills",
      "EN · 5. Data Logging",
      "EN · 6. Map Definition Process",
      "EN · 7. Conclusion",
      "EN · 8. Worked Examples",
      "ES · 1. Introducción",
      "ES · 2. Conocimientos básicos de tuning",
      "ES · 3. Conceptos básicos de la ECU",
      "ES · 4. Habilidades prácticas",
      "ES · 5. Data logging",
      "ES · 6. Pasos para definir mapas en WinOLS",
      "ES · 7. Conclusión",
      "ES · 8. Casos prácticos"
    ],
    "duration": null,
    "image": "https://ecufuelacademy.com/assets/courses/winols.webp",
    "summary": "Capacitación bilingüe sobre WinOLS, desde los fundamentos de ECU y tuning hasta la definición de mapas, data logging y casos prácticos."
  },
  {
    "route": "producto/comparador-hexadecimal",
    "path": "/tienda/comparador-hexadecimal",
    "slug": "comparador-hexadecimal",
    "kind": "product",
    "name": "Comparador hexadecimal",
    "title": "Comparador hexadecimal | Software y recursos automotrices | ECU Fuel Academy",
    "description": "Compara dos archivos binarios byte a byte y muestra las diferencias en formato hexadecimal. Permite localizar qué posiciones cambiaron entre una lectura original y una versión modificada.",
    "image": "https://ecufuelacademy.com/assets/comparador-hexadecimal-real.webp"
  },
  {
    "route": "producto/guia-express-dtc",
    "path": "/tienda/guia-express-dtc",
    "slug": "guia-express-dtc",
    "kind": "product",
    "name": "Guía Express DTC",
    "title": "Guía Express DTC | Software y recursos automotrices | ECU Fuel Academy",
    "description": "Consulta códigos de falla y organiza el diagnóstico con fichas en PDF. Incluye un atlas de oscilogramas, una tabla de valores de referencia, un mapa del conector OBD2 y una hoja de diagnóstico.",
    "image": "https://ecufuelacademy.com/assets/guia-express-dtc.webp"
  },
  {
    "route": "producto/nissan-inmoff",
    "path": "/tienda/nissan-inmoff",
    "slug": "nissan-inmoff",
    "kind": "product",
    "name": "Nissan Inmo OFF",
    "title": "Nissan Inmo OFF | Software y recursos automotrices | ECU Fuel Academy",
    "description": "Herramienta para trabajos autorizados relacionados con el inmovilizador de vehículos Nissan. Antes de solicitarla, confirma con el equipo técnico el modelo, el año y la referencia de la ECU.",
    "image": "https://ecufuelacademy.com/assets/nissan-inmoff-real.webp"
  },
  {
    "route": "producto/pinout-ecu",
    "path": "/tienda/pinout-ecu",
    "slug": "pinout-ecu",
    "kind": "product",
    "name": "Pinout ECU",
    "title": "Pinout ECU | Software y recursos automotrices | ECU Fuel Academy",
    "description": "Consulta la distribución de pines en los conectores de la ECU para identificar conexiones de alimentación, tierra y comunicación. Verifica que el diagrama corresponda a la referencia exacta de tu unidad.",
    "image": "https://ecufuelacademy.com/assets/pinout-ecu.webp"
  },
  {
    "route": "producto/toyolex-3",
    "path": "/tienda/toyolex-3",
    "slug": "toyolex-3",
    "kind": "product",
    "name": "TOYOLEX 3",
    "title": "TOYOLEX 3 | Software y recursos automotrices | ECU Fuel Academy",
    "description": "Software para trabajar con archivos de calibración de unidades de control Toyota y Lexus. Las funciones disponibles dependen del tipo de ECU y de la versión del archivo. Consulta la compatibilidad antes de adquirirlo.",
    "image": "https://ecufuelacademy.com/assets/toyolex-3-real.webp"
  },
  {
    "route": "producto/winols-224-226",
    "path": "/tienda/winols-224-226",
    "slug": "winols-224-226",
    "kind": "product",
    "name": "WinOLS 2.24 y 2.26",
    "title": "WinOLS 2.24 y 2.26 | Software y recursos automotrices | ECU Fuel Academy",
    "description": "Permite analizar y editar mapas de calibración de la ECU, visualizar sus valores en tablas y gráficos y comparar versiones de un archivo. El paquete incluye las versiones 2.24 y 2.26 y un video de instalación.",
    "image": "https://ecufuelacademy.com/assets/winols-224-226-real.webp"
  },
  {
    "route": "servicio-calibracion/stage-1",
    "path": "/calibraciones/stage-1",
    "slug": "stage-1",
    "kind": "service",
    "name": "Stage 1",
    "title": "Calibración Stage 1 para ECU | ECU Fuel Academy",
    "description": "Consulta opciones de calibración Stage 1 para tu vehículo y compara las curvas ilustrativas de potencia disponibles. El resultado depende del motor, su estado y la configuración."
  },
  {
    "route": "servicio-calibracion/stage-2",
    "path": "/calibraciones/stage-2",
    "slug": "stage-2",
    "kind": "service",
    "name": "Stage 2",
    "title": "Calibración Stage 2 para ECU | ECU Fuel Academy",
    "description": "Consulta una calibración Stage 2 de acuerdo con el vehículo, el hardware instalado y su compatibilidad. La evaluación técnica es necesaria antes de confirmar el servicio."
  },
  {
    "route": "servicio-calibracion/egr-off",
    "path": "/calibraciones/egr-off",
    "slug": "egr-off",
    "kind": "service",
    "name": "EGR OFF",
    "title": "Consulta técnica EGR | ECU Fuel Academy",
    "description": "Consulta técnica sobre sistemas EGR y compatibilidad de la ECU. Cualquier intervención debe ajustarse a la normativa aplicable; prioriza el diagnóstico y la reparación de sistemas de emisiones."
  },
  {
    "route": "servicio-calibracion/mejora-de-consumo",
    "path": "/calibraciones/mejora-de-consumo",
    "slug": "mejora-de-consumo",
    "kind": "service",
    "name": "Mejora de consumo",
    "title": "Calibración para mejora de consumo | ECU Fuel Academy",
    "description": "Consulta una calibración orientada a la eficiencia del motor. El consumo real depende de las condiciones del vehículo, su uso y el estilo de conducción; no se garantiza un ahorro específico."
  },
  {
    "route": "servicio-calibracion/inmo-off",
    "path": "/calibraciones/inmo-off",
    "slug": "inmo-off",
    "kind": "service",
    "name": "Inmo OFF",
    "title": "Consulta técnica del inmovilizador ECU | ECU Fuel Academy",
    "description": "Evaluación técnica del inmovilizador limitada a trabajos autorizados por el propietario. Confirma el modelo, la referencia de la ECU y la documentación aplicable."
  },
  {
    "route": "servicio-calibracion/dpf-off",
    "path": "/calibraciones/dpf-off",
    "slug": "dpf-off",
    "kind": "service",
    "name": "DPF OFF",
    "title": "Consulta técnica DPF | ECU Fuel Academy",
    "description": "Consulta técnica del filtro de partículas y compatibilidad de la ECU. Cualquier intervención debe cumplir la normativa de emisiones aplicable; prioriza el diagnóstico y la reparación."
  },
  {
    "route": "servicio-calibracion/otro-servicio",
    "path": "/calibraciones/otro-servicio",
    "slug": "otro-servicio",
    "kind": "service",
    "name": "Otro servicio",
    "title": "Calibración ECU personalizada | ECU Fuel Academy",
    "description": "Solicita una evaluación técnica para tu vehículo indicando marca, modelo, datos de la ECU y herramienta de lectura. El equipo confirmará la disponibilidad y el alcance del servicio."
  },
  {
    "route": "blog",
    "path": "/blog",
    "name": "Blog",
    "title": "Blog de electrónica automotriz | ECU Fuel Academy",
    "description": "Guías técnicas sobre diagramas eléctricos, diagnóstico OBD2, electrónica automotriz y fundamentos de calibración ECU."
  },
  {
    "slug": "como-leer-diagramas-electricos-automotrices",
    "name": "Cómo leer diagramas eléctricos automotrices",
    "category": "Diagramas eléctricos",
    "description": "Aprende qué representa un diagrama eléctrico automotriz, cómo identificar circuitos y elegir el esquema correcto según la marca, modelo y año.",
    "image": "https://ecufuelacademy.com/assets/pinout-ecu.webp",
    "imageAlt": "Conector de una unidad de control automotriz",
    "minutes": 3,
    "sections": [
      {
        "title": "¿Qué es un diagrama eléctrico automotriz?",
        "body": "<p>Un diagrama eléctrico es una representación de las conexiones entre los componentes de un vehículo. Permite entender qué elementos comparten alimentación, masa o comunicación, sin confundir esa relación eléctrica con la ubicación física del cableado.</p><p>Para un taller, la diferencia importa: un esquema explica cómo se relacionan los componentes; un plano de ubicación del arnés explica dónde se encuentran. Ambos pueden ser necesarios para interpretar una falla.</p>"
      },
      {
        "title": "Qué debes identificar en un esquema",
        "body": "<ul><li><strong>Alimentación:</strong> de dónde proviene la energía del circuito y qué protecciones aparecen representadas.</li><li><strong>Masa:</strong> puntos de referencia y retorno eléctrico.</li><li><strong>Conectores y terminales:</strong> referencias que vinculan el esquema con los componentes reales.</li><li><strong>Señales y módulos:</strong> relaciones entre sensores, actuadores y unidades de control.</li><li><strong>Leyenda:</strong> convenciones y símbolos definidos por el fabricante.</li></ul><p>Los colores y números de terminal no se deben asumir a partir de otro vehículo. Revisa siempre la leyenda de la documentación que corresponda.</p>"
      },
      {
        "title": "Cómo elegir el diagrama correcto",
        "body": "<p>Comienza verificando la marca, el modelo, el año y la versión del motor o sistema. Dos vehículos del mismo modelo pueden utilizar configuraciones electrónicas distintas. Cuando se trate de una ECU, registra también su referencia exacta y confirma la orientación de los conectores en la documentación del fabricante.</p><p>En <a href=\"/diagramas\">la biblioteca de diagramas de ECU Fuel Academy</a> puedes seleccionar la marca y consultar los modelos y sistemas disponibles. El acceso es gratuito con registro; no es necesario comprar un curso para entrar a la biblioteca.</p>"
      },
      {
        "title": "Ejemplo: una falla de señal de un sensor",
        "body": "<p>Si el escáner informa una falla relacionada con un sensor, el diagrama ayuda a reconocer el circuito asociado y a formular hipótesis: puede ser el sensor, el conector, el cableado o una condición externa. El esquema no demuestra por sí solo cuál es la causa.</p><p>Registra lo observado y consulta el procedimiento de diagnóstico del fabricante. Evita alimentar, puentear o desconectar terminales por suposición. Las verificaciones eléctricas físicas requieren el procedimiento correcto, herramientas adecuadas y personal competente, especialmente en circuitos de seguridad y alta tensión.</p>"
      },
      {
        "title": "Diagrama y pinout: ¿son lo mismo?",
        "body": "<p>No. El diagrama describe las relaciones eléctricas de un sistema; un pinout identifica las funciones asociadas a los terminales de un conector específico. Se complementan, pero no son intercambiables. Puedes conocer el recurso <a href=\"/tienda/pinout-ecu\">Pinout ECU</a> para consultar referencias disponibles y ampliar tu formación con el <a href=\"/academia/curso-osciloscopio\">curso de osciloscopio automotriz</a>.</p>"
      }
    ],
    "sources": [
      {
        "label": "UNAM, Facultad de Ingeniería: Electrónica automotriz, unidad 1",
        "url": "https://www.campus-virtual.mineria.unam.mx/Mineria/Cursos/ElectronicaAuto/Documentos/Unidad1/u1.pdf#page=27"
      }
    ],
    "cta": {
      "label": "Consultar diagramas gratuitos",
      "path": "/diagramas"
    },
    "route": "articulo/como-leer-diagramas-electricos-automotrices",
    "path": "/blog/como-leer-diagramas-electricos-automotrices",
    "kind": "article",
    "title": "Cómo leer diagramas eléctricos automotrices | ECU Fuel Academy",
    "date": "2026-12-27"
  },
  {
    "slug": "que-significan-los-codigos-dtc-obd2",
    "name": "Qué significan los códigos DTC y cómo interpretarlos",
    "category": "Diagnóstico automotriz",
    "description": "Descubre qué es un código DTC, para qué sirve OBD2 y por qué un código de falla no identifica automáticamente la pieza que debes cambiar.",
    "image": "https://ecufuelacademy.com/assets/guia-express-dtc.webp",
    "imageAlt": "Equipo de diagnóstico y material de consulta de códigos DTC",
    "minutes": 3,
    "sections": [
      {
        "title": "¿Qué es un código DTC?",
        "body": "<p>DTC significa Diagnostic Trouble Code, o código de diagnóstico de falla. Es un identificador que registra el sistema electrónico del vehículo cuando detecta determinadas condiciones anormales. El código orienta la investigación, pero no constituye por sí solo un diagnóstico completo.</p><p>OBD2 permite consultar información de diagnóstico mediante un equipo compatible. Según el vehículo y la herramienta, también puede ser posible consultar datos adicionales o módulos específicos del fabricante.</p>"
      },
      {
        "title": "Qué información conviene guardar antes de interpretar un código",
        "body": "<ul><li>Marca, modelo, año y motor del vehículo.</li><li>Código exacto y módulo que lo reportó.</li><li>Síntoma descrito por el cliente y condiciones en las que aparece.</li><li>Estado del código y datos asociados, si la herramienta los muestra.</li><li>Historial de reparaciones o modificaciones relevantes.</li></ul><p>Conserva el informe original. La documentación del fabricante y las características del sistema ayudan a contextualizar la lectura; no todos los códigos tienen el mismo significado para todas las versiones.</p>"
      },
      {
        "title": "Un código no equivale a una pieza defectuosa",
        "body": "<p>Imagina que se registra una condición anormal en un circuito de sensor. Cambiar ese sensor solo por el texto del DTC puede resultar innecesario: la misma condición puede estar vinculada a problemas de conexión, cableado o funcionamiento del sistema. El código permite acotar las posibles causas, no sustituye el procedimiento de diagnóstico.</p><p>El siguiente paso es revisar el manual de servicio y el <a href=\"/diagramas\">diagrama eléctrico correspondiente</a>, y determinar qué diagnóstico debe realizar personal competente. Los códigos relacionados con frenos, dirección, bolsas de aire u otros sistemas de seguridad requieren especial atención.</p>"
      },
      {
        "title": "¿Qué diferencia hay entre leer, interpretar y borrar un DTC?",
        "body": "<p>Leer consiste en recuperar el registro. Interpretar consiste en relacionarlo con la información técnica y las observaciones del vehículo. Borrar el registro no corrige la causa de la falla y puede eliminar información útil para el diagnóstico; la solución debe confirmarse mediante el procedimiento apropiado.</p>"
      },
      {
        "title": "Recursos para organizar el diagnóstico en el taller",
        "body": "<p>La <a href=\"/tienda/guia-express-dtc\">Guía Express DTC</a> reúne fichas de consulta en PDF, material de referencia de señales y una hoja de diagnóstico. Puedes complementar esos recursos con formación sobre <a href=\"/academia/curso-forscan\">FORScan</a> o <a href=\"/academia/curso-osciloscopio\">osciloscopio automotriz</a>, según tus necesidades.</p><p>Una buena documentación ayuda a explicar al cliente por qué una reparación está justificada y a conservar un registro de lo que se comprobó.</p>"
      }
    ],
    "sources": [
      {
        "label": "Innova: manual en español, sección de códigos DTC",
        "url": "https://csr.innova.com/Content/Manual/InnovaPro/31003.Spanish.pdf#page=20"
      }
    ],
    "cta": {
      "label": "Explorar la Guía Express DTC",
      "path": "/tienda/guia-express-dtc"
    },
    "route": "articulo/que-significan-los-codigos-dtc-obd2",
    "path": "/blog/que-significan-los-codigos-dtc-obd2",
    "kind": "article",
    "title": "Qué significan los códigos DTC y cómo interpretarlos | ECU Fuel Academy",
    "date": "2026-12-27"
  },
  {
    "slug": "que-es-winols-calibracion-ecu",
    "name": "Qué es WinOLS y para qué sirve en la calibración ECU",
    "category": "Calibración electrónica",
    "description": "Conoce qué es WinOLS, qué son los mapas de una ECU y qué fundamentos conviene aprender antes de trabajar con archivos de calibración.",
    "image": "https://ecufuelacademy.com/assets/courses/winols.webp",
    "imageAlt": "Computadora con mapas de calibración y unidad de control del motor",
    "minutes": 3,
    "sections": [
      {
        "title": "¿Qué es WinOLS?",
        "body": "<p>WinOLS es un programa desarrollado por EVC que permite analizar y editar datos contenidos en archivos de unidades de control electrónico (ECU). Se utiliza para identificar posibles mapas, organizar proyectos y estudiar diferentes versiones de un archivo. Su uso exige conocimiento de electrónica automotriz y del funcionamiento del sistema que se analiza.</p><p>No debe confundirse con una interfaz de lectura y escritura de una ECU: el editor de archivos y el equipo que se comunica con el vehículo cumplen funciones distintas.</p>"
      },
      {
        "title": "¿Qué es un mapa de calibración?",
        "body": "<p>Un mapa es una estructura de datos que puede representar valores utilizados por una estrategia de control. Puede estar organizado en tablas con ejes y valores asociados a condiciones de funcionamiento. Identificar una tabla no basta para conocer su significado, sus unidades o su efecto.</p><p>Una interpretación responsable debe contrastar la identificación del archivo, la referencia de la ECU, la definición de los datos y la documentación disponible. No conviene copiar cambios de otro vehículo simplemente porque sus tablas se parecen.</p>"
      },
      {
        "title": "Qué fundamentos conviene conocer antes de estudiar WinOLS",
        "body": "<ul><li>Función general de las unidades de control electrónico y de sus sensores.</li><li>Representación de datos binarios, hexadecimal y organización de archivos.</li><li>Identificación y documentación de la ECU y sus versiones.</li><li>Conceptos de tablas, ejes y unidades de medida.</li><li>Registro de datos, control de versiones y validación técnica.</li></ul><p>Estos fundamentos permiten comprender el contexto de los datos sin tratar una modificación como una receta universal.</p>"
      },
      {
        "title": "Por qué conservar el archivo original y documentar las versiones",
        "body": "<p>Un proyecto ordenado distingue el archivo original de las versiones de trabajo. Registrar qué versión se revisó, su origen y los datos de identificación facilita comparar archivos y detectar cambios inesperados. El <a href=\"/tienda/comparador-hexadecimal\">comparador hexadecimal</a> permite localizar diferencias de bytes; no puede determinar por sí solo si un cambio es correcto o seguro.</p><p>Las calibraciones deben evaluarse con profesionales competentes y respetar requisitos de seguridad, emisiones, garantía y normativa aplicable. El software no garantiza por sí solo ganancias de potencia ni compatibilidad.</p>"
      },
      {
        "title": "Dónde aprender WinOLS en español e inglés",
        "body": "<p>El <a href=\"/academia/curso-winols\">curso WinOLS de ECU Fuel Academy</a> reúne 16 módulos y 95 lecciones organizadas en español e inglés, con fundamentos de ECU, definición de mapas, registro de datos y casos prácticos. Consulta el programa completo y los requisitos de acceso antes de inscribirte.</p><p>Si lo que necesitas es una evaluación técnica para un vehículo específico, revisa las <a href=\"/calibraciones\">opciones de calibración</a> o solicita una consulta personalizada.</p>"
      }
    ],
    "sources": [
      {
        "label": "EVC, documentación oficial de WinOLS",
        "url": "https://www.evc.de/en/product/ols/software/Default.asp"
      }
    ],
    "cta": {
      "label": "Ver programa del curso WinOLS",
      "path": "/academia/curso-winols"
    },
    "route": "articulo/que-es-winols-calibracion-ecu",
    "path": "/blog/que-es-winols-calibracion-ecu",
    "kind": "article",
    "title": "Qué es WinOLS y para qué sirve en la calibración ECU | ECU Fuel Academy",
    "date": "2026-12-27"
  }
];
const origin='https://ecufuelacademy.com';
const home=origin+'/';
const output=new URL('../dist/',import.meta.url);
const template=readFileSync(new URL('index.html',output),'utf8')
 .replaceAll('assets/logo-transparent.png','assets/logo-transparent-v2.webp')
 .replaceAll('https://ecu-fuel-academy.vercel.app/',home)
 .replace(/(href|src)="(assets\/|[\w-]+\.(?:css|js)(?:\?|"))/g,'$1="/$2')
 .replaceAll('url(assets/','url(/assets/')
 .replace(/(src="\/(?:app|design|live|admin|legal|paypal|banner-inspection)\.js)(?:\?[^"]*)?"/g,'$1?v=20261227blog"')
 .replace(/(href="\/(?:design|banner-inspection)\.css)(?:\?[^"]*)?"/g,'$1?v=20261227blog"')
 .replace('type="image/png" href="/assets/logo-transparent-v2.webp"','type="image/webp" href="/assets/logo-transparent-v2.webp"')
 .replace('</head>','<script src="/seo-route.js?v=3"></script></head>')
 .replace("includes(location.hash)","includes(window.ecuRouteHash())");
const routeFile=new URL('seo-route.js',output);
const routing=readFileSync(routeFile,'utf8').replace(/const pages=\[[\s\S]*?\];\nconst map=/,'const pages='+JSON.stringify(pages)+';\nconst map=');
writeFileSync(routeFile,routing);
let html=template;
for(const page of pages.filter(p=>!p.slug))html=html.replaceAll('href="#'+page.route+'"','href="'+page.path+'"');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const links=items=>'<ul>'+items.map(p=>'<li><a href="'+p.path+'">'+esc(p.name)+'</a></li>').join('')+'</ul>';
const articleCards=items=>'<div class="grid ecu-blog-grid">'+items.map(p=>'<article class="card ecu-blog-card"><a class="ecu-blog-image" href="'+p.path+'"><img src="'+esc(p.image)+'" alt="'+esc(p.imageAlt)+'" width="640" height="360" loading="lazy" decoding="async"></a><div class="card-body"><span class="tag">'+esc(p.category)+'</span><h2><a href="'+p.path+'">'+esc(p.name)+'</a></h2><p>'+esc(p.description)+'</p><a class="btn secondary" href="'+p.path+'" aria-label="Leer '+esc(p.name)+'">Leer artículo</a></div></article>').join('')+'</div>';
const articleContent=(p,items)=>'<nav class="ecu-blog-crumb" aria-label="Ruta de navegación"><a href="/">Inicio</a><span aria-hidden="true">/</span><a href="/blog">Blog</a><span aria-hidden="true">/</span><span aria-current="page">'+esc(p.name)+'</span></nav><div class="ecu-article-layout"><article class="ecu-article"><img class="ecu-article-image" src="'+esc(p.image)+'" alt="'+esc(p.imageAlt)+'" width="640" height="360" decoding="async" fetchpriority="high"><div class="ecu-article-inner"><p class="ecu-article-meta"><span>'+esc(p.category)+'</span><time datetime="'+p.date+'">27 de diciembre de 2026</time></p><p class="ecu-article-lead">'+esc(p.description)+'</p>'+p.sections.map((s,i)=>'<section id="tema-'+(i+1)+'"><h2>'+esc(s.title)+'</h2>'+s.body+'</section>').join('')+'<section class="ecu-article-sources"><h2>Fuentes de consulta</h2><ul>'+p.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.label)+'</a></li>').join('')+'</ul><p>Guía introductoria elaborada con asistencia de IA y contrastada con las fuentes indicadas. Para intervenciones en vehículos, consulta la documentación técnica correspondiente.</p></section></div></article><aside class="ecu-blog-aside"><div class="ecu-blog-toc"><h2>En este artículo</h2><ul>'+p.sections.map((s,i)=>'<li><a href="'+p.path+'#tema-'+(i+1)+'">'+esc(s.title)+'</a></li>').join('')+'</ul></div><div class="ecu-blog-cta"><h2>Recursos de ECU Fuel Academy</h2><a class="btn" href="'+p.cta.path+'">'+esc(p.cta.label)+'</a><a class="btn secondary" href="/academia">Explorar cursos</a></div></aside></div><div class="ecu-blog-related"><h2>Más guías técnicas</h2>'+articleCards(items.filter(q=>q.slug!==p.slug))+'</div>';
const parentOf=p=>p.kind==='course'?pages.find(q=>q.route==='academia'):p.kind==='product'?pages.find(q=>q.route==='tienda'):p.kind==='service'?pages.find(q=>q.route==='calibraciones'):p.kind==='article'?pages.find(q=>q.route==='blog'):null;
const childItems=p=>pages.filter(q=>parentOf(q)?.route===p.route);
function fallback(p){
 if(p.route==='blog')return '<div class="pagehead"><div class="wrap"><h1>Blog técnico</h1><p>'+esc(p.description)+'</p></div></div><section class="section"><div class="wrap">'+articleCards(childItems(p))+'</div></section>';
 if(p.kind==='article')return '<div class="pagehead"><div class="wrap"><div class="eyebrow">'+esc(p.category)+'</div><h1>'+esc(p.name)+'</h1><p>'+esc(p.description)+'</p></div></div><section class="section"><div class="wrap">'+articleContent(p,pages.filter(x=>x.kind==='article'))+'</div></section>';
 let extra='';
 const parent=parentOf(p);
 if(p.route==='inicio')extra=links(pages.filter(x=>!x.kind&&x.route!=='inicio'));
 if(childItems(p).length)extra=links(childItems(p));
 if(p.kind==='course')extra='<p>'+esc(p.summary)+'</p><p>'+p.lessons+' lecciones · '+p.modules+' '+(p.modules===1?'módulo':'módulos')+(p.duration?' · '+Math.floor(p.duration/60)+' h '+p.duration%60+' min':'')+'. El acceso al contenido requiere una inscripción confirmada.</p><h2>Contenido del programa</h2><ul>'+p.topics.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>';
 if(p.kind==='product')extra='<p>Confirma compatibilidad, disponibilidad y condiciones antes de comprar.</p>';
 if(p.kind==='service')extra='<p>Consulta la disponibilidad con los datos de tu vehículo y ECU; el alcance depende de la evaluación técnica.</p>';
 if(parent)extra+='<p><a href="'+parent.path+'">Ver '+esc(parent.name)+'</a></p>'+links(childItems(parent).filter(q=>q.slug!==p.slug).slice(0,4));
 if(p.route==='diagramas')extra='<p><a href="/#cuenta">Regístrate o inicia sesión para consultar la biblioteca.</a></p>';
 return '<section class="section"><div class="wrap"><h1>'+esc(p.kind?p.name:p.route==='inicio'?'ECU Fuel Academy: electrónica automotriz profesional':p.title.split(' | ')[0])+'</h1><p>'+esc(p.description)+'</p>'+extra+'</div></section>';
}
for(const p of pages){
 const canonical=origin+p.path;
 const parent=parentOf(p);const children=childItems(p);
 const schema={'@context':'https://schema.org','@graph':[
 {'@type':'Organization','@id':home+'#organization',name:'ECU Fuel Academy',url:home,logo:home+'assets/logo-transparent-v2.webp'},
 {'@type':'WebSite','@id':home+'#website',name:'ECU Fuel Academy',url:home,inLanguage:'es-VE',publisher:{'@id':home+'#organization'}},
 {'@type':'WebPage','@id':canonical+'#webpage',url:canonical,name:p.title,description:p.description,isPartOf:{'@id':home+'#website'},inLanguage:'es-VE',...(p.kind==='product'?{mainEntity:{'@id':canonical+'#product'}}:{})},
 ...(p.kind==='course'?[{'@type':'Course','@id':canonical+'#course',name:p.name,description:p.description,url:canonical,image:p.image,provider:{'@id':home+'#organization'},inLanguage:p.slug==='curso-winols'?['es','en']:'es'}]:[]),
 ...(p.kind==='product'?[{'@type':'Thing','@id':canonical+'#product',name:p.name,description:p.description,url:canonical,image:p.image}]:[]),
 ...(p.kind==='article'?[{'@type':'BlogPosting','@id':canonical+'#article',headline:p.name,description:p.description,image:p.image,datePublished:p.date,dateModified:p.date,author:{'@id':home+'#organization'},publisher:{'@id':home+'#organization'},mainEntityOfPage:{'@id':canonical+'#webpage'},inLanguage:'es-VE'}]:[]),
 ...(p.kind==='service'?[{'@type':'Service','@id':canonical+'#service',name:p.name,description:p.description,url:canonical,provider:{'@id':home+'#organization'}}]:[]),
 ...(children.length?[{'@type':'ItemList','@id':canonical+'#catalog',itemListElement:children.map((q,i)=>({'@type':'ListItem',position:i+1,name:q.name,url:origin+q.path}))}]:[]),
 ...(parent?[{'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:'Inicio',item:home},{'@type':'ListItem',position:2,name:parent.name,item:origin+parent.path},{'@type':'ListItem',position:3,name:p.name,item:canonical}]}]:[])
 ]};
 let out=html.replace(/<title>[^<]*<\/title>/,'<title>'+esc(p.title)+'</title>')
 .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(")/g,'$1'+esc(p.description)+'$2')
 .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g,'$1'+esc(p.title)+'$2')
 .replace(/(<meta property="og:url" content=")[^"]*(")/,'$1'+canonical+'$2')
 .replace('</head>','<link rel="canonical" href="'+canonical+'"><script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script></head>')
 .replace('<main id="app"></main>','<main id="app">'+fallback(p)+'</main>');
 if(p.route==='inicio')out=out.replace('</head>','<link rel="preload" as="image" href="/assets/mobile/hero-hd.webp" media="(max-width:767px)" fetchpriority="high"><link rel="preload" as="image" href="/assets/hero-hd.webp" media="(min-width:768px)" fetchpriority="high"></head>');
 if(p.route!=='inicio')out=out.replace(/<div id="ecu-intro"[\s\S]*?<\/script><header>/,'<header>');
 if(['tienda','academia','diagramas'].includes(p.route))out=out.replace('<body>','<body data-page="'+p.route+'">');
 if(['tienda','academia'].includes(p.route))out=out.replace('</head>','<link rel="preload" as="image" href="/assets/mobile/'+p.route+'.webp" media="(max-width:767px)" fetchpriority="high"><link rel="preload" as="image" href="/assets/'+p.route+'.webp" media="(min-width:768px)" fetchpriority="high"></head>');
 if(p.image)out=out.replace(/(<meta (?:property="og:image"|property="og:image:secure_url"|name="twitter:image") content=")[^"]*(")/g,'$1'+esc(p.image)+'$2').replace('content="image/jpeg"','content="image/webp"').replace('content="Logo oficial de ECU Fuel Academy"','content="'+esc(p.name)+'"');
 if(p.kind)out=out.replace('<head>','<head><base href="/">').replace('<body>','<body data-page="'+(p.kind==='course'?'academia':p.kind==='product'?'tienda':p.kind==='article'?'blog':'calibraciones')+'">');
 if(p.route==='blog')out=out.replace('<body>','<body data-page="blog">');
 if(p.kind==='article')out=out.replace('property="og:type" content="website"','property="og:type" content="article"');
 if(p.kind==='course'||p.kind==='product'){const banner=p.kind==='course'?'academia':'tienda';out=out.replace('</head>','<link rel="preload" as="image" href="/assets/mobile/'+banner+'.webp" media="(max-width:767px)" fetchpriority="high"><link rel="preload" as="image" href="/assets/'+banner+'.webp" media="(min-width:768px)" fetchpriority="high"></head>');}
 const filename=p.path==='/'?'index.html':p.path.slice(1)+'.html';
 if(p.kind)mkdirSync(new URL(filename.slice(0,filename.lastIndexOf('/')+1),output),{recursive:true});
 writeFileSync(new URL(filename,output),out);
}
writeFileSync(new URL('robots.txt',output),'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+home+'sitemap.xml\n');
writeFileSync(new URL('sitemap.xml',output),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+origin+p.path+'</loc>'+(p.date?'<lastmod>'+p.date+'</lastmod>':'')+'</url>').join('')+'</urlset>\n');
