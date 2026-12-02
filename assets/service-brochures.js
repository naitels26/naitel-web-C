/* Public brochure content supplied by NAITEL. English is a faithful translation.
   Names and punctuation are normalized; no prices, guarantees, or delivery claims. */
const naitelBrochures = {
  groups: {
    networks: { es:'Conectividad y protección', en:'Connectivity & protection', color:'#87d4fa' },
    critical: { es:'Infraestructura crítica', en:'Critical infrastructure', color:'#8eafef' },
    projects: { es:'Ingeniería y software', en:'Engineering & software', color:'#82d4c6' },
    advisory: { es:'Atención comercial', en:'Commercial consulting', color:'#b1c5d8' }
  },
  services: {
    connectivity: {
      group:'networks', image:'earth-network.webp', icon:'M4 5h6v6H4zM14 13h6v6h-6zM7 11v6h7M10 8h7v5', related:['ot','engineering'],
      es:{ name:'Conectividad e infraestructura', lead:'NAITEL desarrolla soluciones de conectividad empresarial y redes, incluyendo infraestructura física de telecomunicaciones, cableado estructurado, fibra óptica, redes inalámbricas y diseño e implementación de redes.', tags:['Telecomunicaciones','Redes','Conectividad'],
        capabilities:[['Infraestructura física','Infraestructura de telecomunicaciones, cableado estructurado y fibra óptica.'],['Redes inalámbricas','Soluciones de conectividad mediante redes inalámbricas.'],['Diseño e implementación','Diseño e implementación de redes empresariales.']],
        questions:['¿Qué espacios o sedes necesitas conectar?','¿Qué infraestructura existe actualmente?','¿Qué necesidades de conectividad tiene tu operación?'] },
      en:{ name:'Connectivity & infrastructure', lead:'NAITEL develops business connectivity and networking solutions, including physical telecommunications infrastructure, structured cabling, fiber optics, wireless networks, and network design and implementation.', tags:['Telecommunications','Networks','Connectivity'],
        capabilities:[['Physical infrastructure','Telecommunications infrastructure, structured cabling, and fiber optics.'],['Wireless networks','Connectivity solutions through wireless networks.'],['Design & implementation','Design and implementation of business networks.']],
        questions:['Which spaces or locations need to be connected?','What infrastructure is already in place?','What connectivity does your operation need?'] }
    },
    ot: {
      group:'networks', image:'industrial-robot.jpg', icon:'M12 3 20 6v6c0 5-8 9-8 9s-8-4-8-9V6l8-3ZM8 12l3 3 5-6', related:['connectivity','security'],
      es:{ name:'Ciberseguridad y redes OT', lead:'Servicios de segmentación de redes industriales y empresariales, integración de firewalls, redes y conectividad segura, con enfoque en continuidad operativa.', tags:['Segmentación','Firewalls','Continuidad'],
        capabilities:[['Segmentación de redes','Segmentación de redes industriales y empresariales.'],['Integración de firewalls','Integración de firewalls y redes según las necesidades del proyecto.'],['Conectividad segura','Conectividad segura con enfoque en la continuidad operativa.']],
        questions:['¿Se trata de una red industrial, empresarial o de ambas?','¿Qué equipos y plataformas utilizan actualmente?','¿Qué comunicaciones son esenciales para tu operación?'] },
      en:{ name:'Cybersecurity & OT networks', lead:'Industrial and business network segmentation, firewall integration, networks, and secure connectivity, with a focus on operational continuity.', tags:['Segmentation','Firewalls','Continuity'],
        capabilities:[['Network segmentation','Segmentation of industrial and business networks.'],['Firewall integration','Firewall and network integration according to project needs.'],['Secure connectivity','Secure connectivity with a focus on operational continuity.']],
        questions:['Is this an industrial network, a business network, or both?','What equipment and platforms are currently in use?','Which communications are essential to your operation?'] }
    },
    security: {
      group:'networks', image:'cctv-tracking.webp', icon:'M3 7h12v10H3zM15 10l6-3v10l-6-3M7 7V4h5M7 20h5', related:['ot','connectivity'],
      es:{ name:'Protección de activos y seguridad física', lead:'Soluciones de videovigilancia CCTV, control de acceso, integración de plataformas de video y analítica para seguridad física. Los alcances y capacidades concretas se definen según el proyecto.', tags:['CCTV','Control de acceso','Analítica'],
        capabilities:[['Videovigilancia CCTV','Soluciones de video para seguridad física.'],['Control de acceso','Soluciones de control de acceso para la protección de activos.'],['Plataformas y analítica','Integración de plataformas de video y analítica, con capacidades definidas para cada proyecto.']],
        questions:['¿Qué áreas o activos necesitas proteger?','¿Ya cuentan con cámaras o control de acceso?','¿Qué objetivos tienen para el video y la analítica?'] },
      en:{ name:'Asset protection & physical security', lead:'CCTV surveillance, access control, video platform integration, and analytics for physical security. Specific scope and capabilities are defined for each project.', tags:['CCTV','Access control','Analytics'],
        capabilities:[['CCTV surveillance','Video solutions for physical security.'],['Access control','Access control solutions for asset protection.'],['Platforms & analytics','Integration of video platforms and analytics, with capabilities defined for each project.']],
        questions:['Which areas or assets need protection?','Do you already have cameras or access control?','What are your objectives for video and analytics?'] }
    },
    energy: {
      group:'critical', image:'energy-continuity.webp', icon:'M13 2 5 14h6l-1 8 9-13h-7l1-7Z', related:['datacenter','engineering'],
      es:{ name:'Energía crítica', lead:'Soluciones de respaldo energético mediante sistemas UPS y plantas de emergencia, para ambientes empresariales e industriales que requieren continuidad operativa.', tags:['Sistemas UPS','Plantas de emergencia','Respaldo'],
        capabilities:[['Sistemas UPS','Respaldo energético mediante sistemas de alimentación ininterrumpida.'],['Plantas de emergencia','Soluciones de respaldo mediante plantas de emergencia.'],['Entornos empresariales e industriales','Soluciones orientadas a operaciones que requieren continuidad energética.']],
        questions:['¿Qué equipos o procesos necesitan respaldo?','¿Se trata de un entorno empresarial o industrial?','¿Qué sistemas de respaldo tienen actualmente?'] },
      en:{ name:'Critical power', lead:'Backup power solutions using UPS systems and generators for business and industrial environments that require operational continuity.', tags:['UPS systems','Generators','Backup power'],
        capabilities:[['UPS systems','Backup power through uninterruptible power supply systems.'],['Generators','Backup solutions using emergency generators.'],['Business & industrial environments','Solutions for operations that require power continuity.']],
        questions:['Which equipment or processes need backup power?','Is this a business or industrial environment?','What backup systems are currently in place?'] }
    },
    datacenter: {
      group:'critical', image:'data-center.webp', icon:'M4 3h16v7H4zM4 14h16v7H4zM7 6h1m3 0h6M7 17h1m3 0h6', related:['energy','engineering'],
      es:{ name:'Centros de datos', lead:'Ingeniería e integración de infraestructura para centros de datos y entornos de misión crítica: energía, climatización de precisión, telecomunicaciones y supervisión de infraestructura. La arquitectura se adapta a los requerimientos del cliente.', tags:['Misión crítica','Ingeniería','Integración'],
        capabilities:[['Energía y climatización','Infraestructura de energía y climatización de precisión.'],['Telecomunicaciones','Integración de infraestructura de telecomunicaciones para centros de datos.'],['Supervisión de infraestructura','Supervisión y arquitectura adaptadas a los requerimientos del cliente.']],
        questions:['¿Es una instalación nueva o una existente?','¿Qué requerimientos tiene tu infraestructura TI?','¿Qué sistemas de energía y climatización existen?'] },
      en:{ name:'Data centers', lead:'Infrastructure engineering and integration for data centers and mission-critical environments: power, precision cooling, telecommunications, and infrastructure monitoring. The architecture is adapted to customer requirements.', tags:['Mission-critical','Engineering','Integration'],
        capabilities:[['Power & cooling','Power and precision cooling infrastructure.'],['Telecommunications','Integration of telecommunications infrastructure for data centers.'],['Infrastructure monitoring','Monitoring and architecture adapted to customer requirements.']],
        questions:['Is this a new or existing installation?','What does your IT infrastructure require?','Which power and cooling systems are already in place?'] }
    },
    engineering: {
      group:'projects', image:'engineering-industrial-v4.webp', icon:'M4 20V5h7v15M11 10h9v10M2 20h20M7 8v1m0 3v1m0 3v1m8-3h2m-2 3h2', related:['software','commercial'],
      es:{ name:'Ingeniería y gestión integral', lead:'NAITEL acompaña la ingeniería conceptual, selección y suministro de tecnología, coordinación e implementación técnica de proyectos de infraestructura.', tags:['Ingeniería conceptual','Tecnología','Implementación'],
        capabilities:[['Ingeniería conceptual','Acompañamiento en la definición conceptual del proyecto de infraestructura.'],['Selección y suministro','Selección y suministro de tecnología para el proyecto.'],['Coordinación técnica','Coordinación e implementación técnica de proyectos de infraestructura.']],
        questions:['¿Cuál es el objetivo del proyecto?','¿En qué etapa se encuentra actualmente?','¿Qué tecnologías o disciplinas necesitan coordinar?'] },
      en:{ name:'Engineering & project coordination', lead:'NAITEL supports conceptual engineering, technology selection and supply, coordination, and technical implementation of infrastructure projects.', tags:['Conceptual engineering','Technology','Implementation'],
        capabilities:[['Conceptual engineering','Support in defining the infrastructure project concept.'],['Selection & supply','Technology selection and supply for the project.'],['Technical coordination','Coordination and technical implementation of infrastructure projects.']],
        questions:['What is the project objective?','What stage is it currently at?','Which technologies or disciplines need coordination?'] }
    },
    software: {
      group:'projects', icon:'m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18', related:['engineering','commercial'],
      es:{ name:'Desarrollo de software', lead:'Desarrollo e integración de software para la optimización de tareas. La arquitectura se adapta a los requerimientos del cliente.', tags:['Desarrollo','Integración','Optimización'],
        capabilities:[['Desarrollo de software','Desarrollo orientado a los requerimientos del cliente.'],['Integración de software','Integración de software de acuerdo con las necesidades del proyecto.'],['Optimización de tareas','Soluciones de software para apoyar la optimización de tareas.']],
        questions:['¿Qué tarea o proceso quieres optimizar?','¿Qué herramientas utilizan actualmente?','¿Qué requerimientos de integración necesitan evaluar?'] },
      en:{ name:'Software development', lead:'Software development and integration to optimize tasks. The architecture is adapted to customer requirements.', tags:['Development','Integration','Optimization'],
        capabilities:[['Software development','Development based on customer requirements.'],['Software integration','Software integration according to project needs.'],['Task optimization','Software solutions to support task optimization.']],
        questions:['Which task or process do you want to optimize?','Which tools are currently in use?','Which integration requirements need to be assessed?'] }
    },
    commercial: {
      group:'advisory', image:'contact-meeting.webp', icon:'M4 4h16v12H9l-5 4V4ZM8 8h8m-8 4h5', related:['engineering','software'],
      es:{ name:'Atención comercial', lead:'NAITEL ofrece contacto con un consultor para coordinar una sesión personalizada de diagnóstico técnico sin costo. La confirmación de la sesión depende del equipo comercial.', tags:['Consultoría','Diagnóstico','Sin costo'],
        capabilities:[['Contacto con un consultor','Comparte las necesidades de tu proyecto con el equipo comercial.'],['Diagnóstico técnico','Coordinación de una sesión personalizada de diagnóstico técnico sin costo.'],['Confirmación de la sesión','La sesión se coordina y confirma con el equipo comercial.']],
        questions:['¿Sobre qué servicio te gustaría conversar?','¿Cuál es la necesidad principal de tu proyecto?','¿Qué fecha y horario prefieres proponer?'] },
      en:{ name:'Commercial consulting', lead:'NAITEL offers contact with a consultant to coordinate a personalized technical assessment at no cost. The commercial team must confirm the session.', tags:['Consulting','Assessment','At no cost'],
        capabilities:[['Contact a consultant','Share your project needs with the commercial team.'],['Technical assessment','Coordination of a personalized technical assessment at no cost.'],['Session confirmation','The commercial team coordinates and confirms the session.']],
        questions:['Which service would you like to discuss?','What is the main need for your project?','Which date and time would you like to propose?'] }
    }
  }
};
