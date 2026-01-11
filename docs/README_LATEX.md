# Documentation LaTeX - Système de Location de Véhicules

Ce dossier contient la documentation complète du projet en LaTeX.

## 📄 Fichiers Disponibles

### 1. Rapport Détaillé (`rapport_projet.tex`)
Rapport complet du projet incluant:
- Introduction et contexte
- Analyse et conception (avec espaces pour diagrammes UML)
- Architecture du système
- Fonctionnalités implémentées
- Implémentation technique
- Tests et validation
- Déploiement
- Conclusion et perspectives

### 2. Présentation (`presentation.tex`)
Présentation Beamer (PowerPoint) incluant:
- Introduction et technologies
- Analyse (acteurs, cas d'utilisation)
- Conception (architecture, modèle de données)
- Réalisation (API, interface, fonctionnalités)
- Tests et validation
- Démonstration
- Conclusion

## 🔧 Compilation

### Prérequis
Installer une distribution LaTeX complète:

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install texlive-full
sudo apt-get install texlive-lang-french
sudo apt-get install texlive-latex-extra
```

**macOS:**
```bash
brew install --cask mactex
```

**Windows:**
Télécharger et installer MiKTeX: https://miktex.org/download

### Compiler le Rapport

```bash
cd docs
pdflatex rapport_projet.tex
pdflatex rapport_projet.tex  # Deux fois pour les références
```

### Compiler la Présentation

```bash
cd docs
pdflatex presentation.tex
pdflatex presentation.tex  # Deux fois pour les références
```

### Compilation avec Bibliographie (si ajoutée)

```bash
pdflatex rapport_projet.tex
bibtex rapport_projet
pdflatex rapport_projet.tex
pdflatex rapport_projet.tex
```

## 📊 Diagrammes UML

Les documents LaTeX contiennent des espaces réservés pour les diagrammes UML.

### Option 1: Utiliser TikZ/pgf-umlcd (Inclus)
Les diagrammes de base sont déjà inclus en TikZ. Vous pouvez les personnaliser.

### Option 2: Créer avec des outils externes
1. **PlantUML** (Recommandé)
   ```bash
   # Installer PlantUML
   sudo apt-get install plantuml
   
   # Créer un fichier .puml et générer l'image
   plantuml diagram.puml
   ```

2. **draw.io / diagrams.net**
   - Créer les diagrammes en ligne
   - Exporter en PDF ou PNG
   - Inclure dans LaTeX avec `\includegraphics`

3. **StarUML / Visual Paradigm**
   - Créer les diagrammes
   - Exporter en image
   - Inclure dans le document

### Exemple d'inclusion d'image externe:

```latex
\begin{figure}[H]
\centering
\includegraphics[width=0.8\textwidth]{images/use_case_diagram.png}
\caption{Diagramme de cas d'utilisation}
\end{figure}
```

## 📸 Captures d'Écran

Pour la présentation, ajoutez des captures d'écran:

```bash
# Créer un dossier images
mkdir -p docs/images

# Prendre des captures d'écran de l'application
# Puis les inclure dans la présentation
```

Exemple d'inclusion:
```latex
\begin{frame}
\frametitle{Interface - Catalogue}
\begin{center}
\includegraphics[width=0.9\textwidth]{images/catalogue.png}
\end{center}
\end{frame}
```

## 🎨 Personnalisation

### Modifier le Thème de la Présentation

Dans `presentation.tex`, ligne 11:
```latex
\usetheme{Madrid}  % Autres: Berlin, Copenhagen, Warsaw, etc.
\usecolortheme{default}  % Autres: beaver, crane, dolphin, etc.
```

### Ajouter un Logo

```latex
\logo{\includegraphics[height=1cm]{images/logo.png}}
```

### Modifier les Couleurs

```latex
\definecolor{myblue}{RGB}{65, 105, 225}
\setbeamercolor{structure}{fg=myblue}
```

## 📝 Contenu à Compléter

### Dans le Rapport:
1. ✅ Remplacer "Votre Nom" et "Votre Établissement"
2. ⚠️ Ajouter les diagrammes UML détaillés
3. ⚠️ Ajouter des captures d'écran si souhaité
4. ⚠️ Compléter la section "Liens Utiles" avec votre repo GitHub

### Dans la Présentation:
1. ✅ Remplacer "Votre Nom" et "Votre Établissement"
2. ⚠️ Ajouter les diagrammes UML
3. ⚠️ Ajouter les captures d'écran de l'application
4. ⚠️ Personnaliser les couleurs/thème selon vos préférences

## 🔍 Vérification

Après compilation, vérifiez:
- [ ] Toutes les pages sont générées
- [ ] Les références croisées fonctionnent
- [ ] La table des matières est correcte
- [ ] Les diagrammes sont visibles
- [ ] Les captures d'écran sont de bonne qualité
- [ ] Pas d'erreurs de compilation

## 📚 Ressources Utiles

- **LaTeX Documentation**: https://www.latex-project.org/help/documentation/
- **Beamer User Guide**: https://ctan.org/pkg/beamer
- **TikZ Manual**: https://ctan.org/pkg/pgf
- **PlantUML**: https://plantuml.com/
- **Overleaf** (éditeur en ligne): https://www.overleaf.com/

## 💡 Conseils

1. **Compilez régulièrement** pour détecter les erreurs tôt
2. **Utilisez un éditeur LaTeX** comme TeXstudio, TeXmaker, ou VS Code avec extension LaTeX
3. **Sauvegardez vos sources** avant de compiler
4. **Testez la présentation** en mode plein écran avant la soutenance
5. **Préparez une version PDF** de secours

## 🎯 Résultat Attendu

Après compilation, vous obtiendrez:
- `rapport_projet.pdf` - Rapport complet (~20-30 pages)
- `presentation.pdf` - Présentation (~25-30 slides)

Ces documents sont prêts pour:
- ✅ Impression
- ✅ Soutenance de projet
- ✅ Archivage académique
- ✅ Portfolio professionnel

## 📧 Support

Pour toute question sur LaTeX:
- Stack Exchange (TeX): https://tex.stackexchange.com/
- Forum LaTeX: https://latex.org/forum/

Bon courage pour votre soutenance ! 🚀
