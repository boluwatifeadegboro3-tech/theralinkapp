import "@lovable.dev/ai-gateway";

/* MIT License

Copyright (c) 2026 Elevenlabs.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE. */
declare namespace ModelContract_de9e2e869f087c3f {
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        
        AudioResponse: Blob;
        Request_EffectsSpecInput: {
            background_noise_id?: string | null;
            distance?: number | null;
            environment_id?: string | null;
            filter_preset_id?: string | null;
            pan?: number | null;
            seed?: number | null;
            send_level?: number | null;
        } & {
            [key: string]: unknown;
        };
        Request_PronunciationDictionaryVersionLocator: {
            pronunciation_dictionary_id: string;
            version_id?: string | null;
        } & {
            [key: string]: unknown;
        };
        Request_VoiceSettings: {
            similarity_boost?: number | null;
            speed?: number | null;
            stability?: number | null;
            style?: number | null;
            use_speaker_boost?: boolean | null;
        } & {
            [key: string]: unknown;
        };
        SpeechRequest: {
            apply_language_text_normalization?: boolean;
            
            apply_text_normalization?: "auto" | "on" | "off";
            audio_effects?: components["schemas"]["Request_EffectsSpecInput"] | null;
            
            language_code?: ("ar" | "bg" | "cs" | "da" | "de" | "el" | "en" | "es" | "fi" | "fil" | "fr" | "hi" | "hr" | "id" | "it" | "ja" | "ko" | "ms" | "nl" | "pl" | "pt" | "ro" | "ru" | "sk" | "sv" | "ta" | "tr" | "uk" | "zh") | null;
            
            model: "elevenlabs/eleven_multilingual_v2";
            next_request_ids?: string[] | null;
            next_text?: string | null;
            output_format?: ("mp3_22050_32" | "mp3_24000_48" | "mp3_44100_32" | "mp3_44100_64" | "mp3_44100_96" | "mp3_44100_128" | "mp3_44100_192" | "pcm_8000" | "pcm_16000" | "pcm_22050" | "pcm_24000" | "pcm_32000" | "pcm_44100" | "pcm_48000" | "ulaw_8000" | "alaw_8000" | "opus_48000_32" | "opus_48000_64" | "opus_48000_96" | "opus_48000_128" | "opus_48000_192") | null;
            previous_request_ids?: string[] | null;
            previous_text?: string | null;
            pronunciation_dictionary_locators?: components["schemas"]["Request_PronunciationDictionaryVersionLocator"][] | null;
            seed?: number | null;
            stream_format?: "audio" | null;
            text: string;
            use_pvc_as_ivc?: boolean;
            
            voice_id: "hpp4J3VqNfWAUOO0d1Us" | "gOupLcAkjEnguROwi4oS" | "OZ0L6eISlOejga3XjDFt" | "WQP7cQUF5aAS6Axh5yaa" | "jSuBIjxMKhqIfb0wCK1F" | "6WwXjDDEMyNmFG95zycZ" | "5OSluWlAJntR1KG2pWaB" | "dvbL7qkNGZY1IqPGZAjM" | "10NkTYmU7tSz3Kkl3Lex" | "ktkP7Nsj67dw2zcplQYt" | "BFd5oBc2DDna33pSi4Gf" | "QtY3JBOUKEB5xzrRfOKc" | "7QN34D2r3hCNwbOYIeK0" | "g7LVvkPWALzPxOQbF6OE" | "l7kNoIfnJKPg7779LI2t" | "AaOhDHYJ1XLZk74lXhdE" | "8dEUmyPMdDdK91vboYih" | "fnYMz3F5gMEDGMWcH1ex" | "22N9cF8z0o7y23njdyaY" | "FrS6cKLB1wg4WYgPa9GW" | "YX3sKAzF8vRYXlehXyAf" | "Dh68koMHNSYl8A1jH9Je";
            voice_settings?: components["schemas"]["Request_VoiceSettings"] | null;
        } & {
            [key: string]: unknown;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;

}
/* MIT License

Copyright (c) 2026 Elevenlabs.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE. */
declare namespace ModelContract_f7b23527b809f441 {
export type paths = Record<string, never>;
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        
        AudioResponse: Blob;
        MusicRequest: ({
            composition_plan?: components["schemas"]["Request_MusicPrompt"] | components["schemas"]["Request_CompositionPlan"] | null;
            finetune_id?: string | null;
            force_instrumental?: boolean;
            
            model: "elevenlabs/music_v2";
            music_length_ms?: number | null;
            output_format?: ("auto" | "mp3_48000_128" | "mp3_48000_192" | "mp3_48000_240" | "mp3_48000_320" | "mp3_22050_32" | "mp3_24000_48" | "mp3_44100_32" | "mp3_44100_64" | "mp3_44100_96" | "mp3_44100_128" | "mp3_44100_192") | null;
            prompt?: string | null;
            seed?: number | null;
            stream_format?: "audio" | null;
        } & {
            [key: string]: unknown;
        }) & ({
            prompt: string;
        } | {
            composition_plan: unknown;
        });
        Request_AudioRefChunk: {
            range: components["schemas"]["Request_TimeRange"];
            song_id: string;
        } & {
            [key: string]: unknown;
        };
        Request_CompositionPlan: {
            chunks: (components["schemas"]["Request_GenerationChunkInput"] | components["schemas"]["Request_AudioRefChunk"])[];
        } & {
            [key: string]: unknown;
        };
        Request_GenerationChunkInput: {
            condition_strength?: ("low" | "medium" | "high" | "xhigh") | unknown | null;
            conditioning_ref?: components["schemas"]["Request_AudioRefChunk"] | null;
            context_adherence?: ("low" | "medium" | "high") | unknown | null;
            duration_ms: number;
            negative_styles?: string[] | null;
            positive_styles: string[];
            text: string;
        } & {
            [key: string]: unknown;
        };
        Request_MusicPrompt: {
            negative_global_styles: string[];
            positive_global_styles: string[];
            sections: components["schemas"]["Request_SongSection"][];
        } & {
            [key: string]: unknown;
        };
        Request_SectionSource: {
            negative_ranges?: components["schemas"]["Request_TimeRange"][] | null;
            range: components["schemas"]["Request_TimeRange"];
            song_id: string;
        } & {
            [key: string]: unknown;
        };
        Request_SongSection: {
            duration_ms: number;
            lines: string[];
            negative_local_styles: string[];
            positive_local_styles: string[];
            section_name: string;
            source_from?: components["schemas"]["Request_SectionSource"] | null;
        } & {
            [key: string]: unknown;
        };
        Request_TimeRange: {
            end_ms: number;
            start_ms: number;
        } & {
            [key: string]: unknown;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;

}
declare module "@lovable.dev/ai-gateway" {
  interface GeneratedModelsBySurface {
    "chat-completions": "google/gemini-2.5-flash" | "google/gemini-2.5-flash-image" | "google/gemini-2.5-flash-lite" | "google/gemini-2.5-pro" | "google/gemini-3-flash-preview" | "google/gemini-3-pro-image" | "google/gemini-3.1-flash-image" | "google/gemini-3.1-flash-lite" | "google/gemini-3.1-pro-preview" | "google/gemini-3.5-flash" | "google/gemini-3.6-flash" | "google/gemini-3.7-flash" | "google/gemini-3.8-flash" | "openai/chat-latest" | "openai/gpt-5" | "openai/gpt-5-mini" | "openai/gpt-5-nano" | "openai/gpt-5.2" | "openai/gpt-5.4" | "openai/gpt-5.4-mini" | "openai/gpt-5.4-nano" | "openai/gpt-5.5" | "openai/gpt-5.6-luna" | "openai/gpt-5.6-sol" | "openai/gpt-5.6-terra" | "openai/gpt-6-astra";
    "responses": "openai/chat-latest" | "openai/gpt-5" | "openai/gpt-5-mini" | "openai/gpt-5-nano" | "openai/gpt-5.2" | "openai/gpt-5.4" | "openai/gpt-5.4-mini" | "openai/gpt-5.4-nano" | "openai/gpt-5.4-pro" | "openai/gpt-5.5" | "openai/gpt-5.5-pro" | "openai/gpt-5.6-luna" | "openai/gpt-5.6-sol" | "openai/gpt-5.6-terra" | "openai/gpt-6-astra";
    "messages": never;
    "interactions": never;
    "image-generation": "google/gemini-2.5-flash-image" | "google/gemini-3-pro-image" | "google/gemini-3.1-flash-image" | "google/gemini-3.1-flash-lite-image" | "openai/gpt-image-1-mini" | "openai/gpt-image-2";
    "image-edit": "openai/gpt-image-1-mini" | "openai/gpt-image-2";
    "embeddings": "google/gemini-embedding-001" | "google/gemini-embedding-2" | "openai/text-embedding-3-large" | "openai/text-embedding-3-small";
    "speech": "elevenlabs/eleven_multilingual_v2" | "google/gemini-2.5-flash-lite-preview-tts" | "google/gemini-2.5-flash-tts" | "google/gemini-2.5-pro-tts" | "google/gemini-3.1-flash-tts-preview" | "openai/gpt-4o-mini-tts";
    "transcription": "google/gemini-3.5-transcribe" | "openai/gpt-4o-mini-transcribe" | "openai/gpt-4o-transcribe";
    "music": "elevenlabs/music_v2";
    "videos": "google/gemini-omni-1.1-flash" | "google/veo-3.1" | "google/veo-3.1-fast" | "google/veo-3.1-lite";
    "systemone": never;
    "live": never;
  }
  interface SpeechFieldsByModel {
    "elevenlabs/eleven_multilingual_v2": ModelContract_de9e2e869f087c3f.components["schemas"]["SpeechRequest"];
  }
  interface SpeechResponseByModel {
    "elevenlabs/eleven_multilingual_v2": ModelContract_de9e2e869f087c3f.components["schemas"]["AudioResponse"];
  }
  interface MusicFieldsByModel {
    "elevenlabs/music_v2": ModelContract_f7b23527b809f441.components["schemas"]["MusicRequest"];
  }
  interface MusicResponseByModel {
    "elevenlabs/music_v2": ModelContract_f7b23527b809f441.components["schemas"]["AudioResponse"];
  }
}
