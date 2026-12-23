import { defineTerms } from './define';

export const genai = defineTerms('genai', [
  // Beginner
  [1, 'Prompt', 'The instructions and question you give an AI model', 'The input text a model responds to. Clear goals, context and examples in it usually matter more than clever wording.'],
  [1, 'Token', 'The chunk of text a model reads and writes', 'Models split text into tokens, often parts of words. Limits and pricing are counted in tokens, not characters.'],
  [1, 'LLM', 'An AI model trained on huge amounts of text to predict the next word', 'A large language model: a neural network trained on text that generates language by predicting likely next tokens.'],
  [1, 'Model', 'The trained system that turns input into output', 'The learned parameters and architecture that produce predictions. Different models trade off quality, speed and cost.'],
  [1, 'Chatbot', 'A conversational interface built on a language model', 'An app that holds a back-and-forth conversation, sending the chat history to a model on each turn.'],
  [1, 'Dataset', 'The collection of examples a model learns from', 'The data used to train or evaluate a model. Its quality and coverage shape what the model can and can’t do.'],
  [1, 'Bias', 'Unfair patterns a model picks up from its data', 'Systematic skew in outputs, often reflecting imbalances in training data. It needs testing and mitigation, not just good intentions.'],
  [1, 'Context', 'Everything the model can see in one request', 'The context window holds the prompt, history and any added documents. Anything outside it, the model simply doesn’t know.'],
  // Practitioner
  [2, 'Embedding', 'A list of numbers that captures the meaning of text', 'A vector representation where similar meanings sit close together. It powers semantic search and clustering.'],
  [2, 'RAG', 'Looking up relevant documents and adding them to the prompt', 'Retrieval-augmented generation: search your own data, put the best matches in the context, and have the model answer from them.'],
  [2, 'Agent', 'A model that plans steps and calls tools in a loop', 'A system where the model decides which tool to use, sees the result and continues until the task is done.'],
  [2, 'Fine-tune', 'Further training a model on your own examples', 'Adjusting a pre-trained model’s weights with task-specific data to change its style or behaviour.'],
  [2, 'Vector DB', 'A database built to search embeddings by similarity', 'Stores vectors and finds the nearest ones to a query quickly, usually with approximate nearest-neighbour indexes.'],
  [2, 'Grounding', 'Tying a model’s answer to trusted sources', 'Supplying facts in the context and asking for answers based on them, often with citations, to reduce made-up content.'],
  [2, 'Tool use', 'Letting a model call functions such as search or a calculator', 'The model returns a structured request to call a tool you defined; your code runs it and sends back the result.'],
  [2, 'Chunking', 'Splitting long documents into pieces before indexing', 'Breaking text into sections sized for embedding and retrieval. Chunk size and overlap strongly affect RAG quality.'],
  // Lead
  [3, 'Attention', 'The mechanism that lets a transformer weigh other tokens', 'Self-attention lets each token look at every other token and decide how much each matters. It’s the core of transformers.', 'https://arxiv.org/abs/1706.03762'],
  [3, 'MCP', 'An open protocol for connecting AI apps to tools and data', 'The Model Context Protocol standardises how applications expose tools, resources and prompts to AI models.', 'https://modelcontextprotocol.io/'],
  [3, 'Evals', 'Automated tests that measure model or prompt quality', 'Sets of inputs with expected outcomes or graders, run on every change so you know whether quality went up or down.'],
  [3, 'LoRA', 'Fine-tuning by training small add-on matrices instead of the whole model', 'Low-Rank Adaptation freezes the base weights and learns small low-rank updates, making fine-tuning far cheaper.', 'https://arxiv.org/abs/2106.09685'],
  [3, 'Quantize', 'Store weights with fewer bits to run a model cheaper', 'Quantization reduces numeric precision, such as 16-bit to 4-bit, cutting memory and speeding up inference with some quality loss.'],
  [3, 'Reranker', 'A second model that reorders search results by relevance', 'After a fast retrieval step, a reranker scores each query and document pair more precisely and keeps the best few.'],
  [3, 'Guardrail', 'Checks around a model that block unsafe input or output', 'Validation, filters and policies applied before and after model calls, such as schema checks or content rules.'],
  [3, 'Inference', 'Running a trained model to get an answer', 'The prediction phase, as opposed to training. Latency, throughput and cost per token are inference concerns.'],
]);
