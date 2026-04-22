Voici mon SideProjet. Tu pars de 0 pour tout faire. Analyse l'ensemble des information. Et pose moi un maximum de question pour bien comprendre ce qu'il faut faire, pourquoi et comment

# Context
Pour le travail j'utilise notion.
j'ai une page ou tout les jours j'encode des TQ (tache quotidienne), j'encode ces tq en minutes. L'objectif est d'avoir 480 minutes par jours avec l'ensemble des tq encodé sur une journée.

# Problématique
Mon problème étant que je fait rarement que 480 minutes. Souvent plus, parfois moins.
Tout le temp fait en plus je suis sencé le rattraper. Cependant je n'arrive pas a savoir combien de temps j'ai en trop ou en moins.

# Solution
En utilisans React, Tailwind et Shadcn-ui dans leurs dernières versions.
Je voudrais via Api notion, pouvoir récupéré toutes mes TQ depuis une date donner (ce peut être, depuis 2 semaine. Comme depuis 1 an.)
Puis afficher plusieurs stats via des charts et autres.

Les deux plus important.
1 - Chart en ligne, qui me permet d'avoir l'évolution de l'avant/retard que j'ai avec le temps.
2 - Chart de type Camenbere qui me permet de savoir l'état actuel de mon avance/retard pour savoir combien de temp je doit récupéré.

Le reste est du bonnus mais j'aimerais pourquoi pas, avoir des stats du genre:
- semaine la plus longue / courte (doit prendre en compte que la semaine actuelle n'est pas terminer)
- journée la plus longue / courte (doit aussi prendre en compte que la journée d'aujourd'hui n'est pas terminée)
- durée moyenne des journée celles qui dépassent 480
- durée moyenne des journée pour celles a moins de 480
- durée moyenne des semaine qui dépassent 5*480
- durée moyenne des semaine qui font moins de 5*480
- durée moyenne des journée (pour toutes les journée de travail confondue)
- durée moyenne des semaine (pour toutes les semaine de travail confondue)
- Le nom du jour ou je travail le plus en moyenne
- Le nom du jour ou je travail le moins en moyenne
- La semaine (Numéro sur l'année + numéro semaine dans le mois (exexmple semaine 17,  4 em semaine Avril)) ou j'ai le plus / le moin travailler.
- Minutes/Heurs/Jours totals travailler 

et d'autres stats qui pourrais être intéréssantes. 


# Containte
- Il faut prendre en compte pour les moyennes sur les stats qu'une journée/semaine n'est pas forcément finie
- Il faut prendre en compte unniquement les jours travailler. Et donc ne pas prendre en compte les weekend ou jours ou il n'y a pas de TQ encodé
- Tout est fait en Type script, React, Tailwind, ShadCn ui.
- Ne pas utiliser d'autres packages sauf si nessesaire.
- Respecter les pricipe fondamentaux de dev, et a minima, KISS, DRY, SOLID
- Géré les cas d'erreur et d'information via des toast
- Entièrement statique, pas de commande de start / server de dev. Juste ouvrir la fichier final

# Workflow
- Start de l'app
- Demande le token api notion si pas définis dans .env puis l'enregistre
- "Bonjours {{Nom prénom}}" (via api notion)
- Demande la période souhaité de jj/mm/YYYY à jj/mm/YYYY
- Un bouton charger les tq
- Puis la page charge dynamiquement l'ensemble des demandes fait précédement