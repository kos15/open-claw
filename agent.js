import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { loadEnvFile } from "node:process";
import { execSync } from "node:child_process";
import { z } from "zod";

loadEnvFile(".env");

const openAIAgent = new OpenAI();

//Tools
function executeCommand(cmd = ''){
    const result = execSync(cmd);
    return result.toString();
}

const functionMapping = {
    executeCommand
}

const SYSTEM_PROMPT = `You are an expert AI Assistant that is expert in controlling the user's machine.
    Analyse the user's query carefully and plan the steps on what needs to be done.
    than based on the user query you can create a cmmand and than call the tool to run that command on user's machine.
    
    Available Tools:
    - executeCommand(command: string): Output from the command.
    You can use executeCommand tool to execute any command on user's machine.
    `;

const outputSchema = z.object({
    type: z.enum(['tool_call', 'text']).describe('what kind of response this is.'),
    finalOutput: z.boolean().describe("if this is the last message of the chat"),
    text_content: z.string().optional().nullable().describe("text content if type is text"),
    tool_call: z.object({
        tool_name: z.string().describe('name of the tool'),
        params: z.array(z.string())
    }).optional().nullable().describe("the params to call the tool if type is tool_call"),
});

const messages = [{
    role: "system",
    content: SYSTEM_PROMPT
}]

export async function run(query = "") {
    messages.push({
            role: "user",
            content: query
        });
    while(true){

    const result = await openAIAgent.responses.parse({
        model: 'gpt-4.1',
        text:{
            format: zodTextFormat(outputSchema, 'output')
        },
        input: messages
    });
    const parsedOutput = result.output_parsed;
    messages.push({role: 'assistant', content: result.output_text ?? JSON.stringify(parsedOutput) })
    switch(parsedOutput.type){
        case 'tool_call':{
            if(parsedOutput.tool_call){
                const {tool_name, params} = parsedOutput.tool_call;
                console.log(`Tool call ${tool_name}: ${params}`)
                if(functionMapping[tool_name]) {
                    const toolOutput = functionMapping[tool_name](params.join(" "));
                    console.log(`Tool Output: ${toolOutput}`);
                    messages.push({role:"developer", content:JSON.stringify({tool_name, params, tool_output: toolOutput}) })
                }
            }
        }
        break;
        case "text":{
            console.log(parsedOutput.text_content)
            break;
        }
        break
    }
    if(parsedOutput.finalOutput) return messages;
    console.log("Agent says: ", JSON.stringify(result.output_parsed, null,2));
}
}

run("create a folder name todo inside which using html ,css, js make a nice todo website");