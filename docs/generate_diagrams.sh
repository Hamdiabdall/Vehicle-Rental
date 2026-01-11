#!/bin/bash
# Script pour générer tous les diagrammes PlantUML

echo "🎨 Génération des diagrammes UML..."

# Vérifier si PlantUML est installé
if ! command -v plantuml &> /dev/null; then
    echo "❌ PlantUML n'est pas installé!"
    echo "📦 Installation:"
    echo "   Ubuntu/Debian: sudo apt-get install plantuml"
    echo "   macOS: brew install plantuml"
    echo "   Ou télécharger: https://plantuml.com/download"
    exit 1
fi

# Créer le dossier images s'il n'existe pas
mkdir -p images

# Générer tous les diagrammes
echo "📊 Génération du diagramme de cas d'utilisation..."
plantuml -tpng diagrams.puml -o images

echo "✅ Diagrammes générés dans le dossier images/"
echo ""
echo "📄 Fichiers créés:"
ls -lh images/*.png

echo ""
echo "💡 Pour utiliser dans LaTeX:"
echo "   \\includegraphics[width=0.8\\textwidth]{images/use_case_diagram.png}"
echo ""
echo "✨ Terminé!"
