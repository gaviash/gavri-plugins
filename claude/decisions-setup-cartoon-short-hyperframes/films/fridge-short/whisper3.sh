export PATH=/home/linuxbrew/.linuxbrew/bin:$PATH
cd ~/claude-server/fridge-short
for T in G H I; do whisper voice_fish/$T/voice_tight.wav --model small --language en --word_timestamps True --output_format txt --output_dir voice_fish/$T/whisper > voice_fish/$T/whisper.log 2>&1; done
echo WHISPER_DONE
