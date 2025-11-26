import { WorkflowDTO } from '../../../src/components/dto/workflow.dto';
import { PersonaWFDTO } from '../../../src/components/dto/persona-wf.dto';
import { InformacionTransaccional } from '../../../src/components/dto/informacion-transaccional.dto';

describe('WorkflowDTO', () => {
  let workflowDTO: WorkflowDTO;

  beforeEach(() => {
    workflowDTO = new WorkflowDTO();
  });

  it('should be defined', () => {
    expect(workflowDTO).toBeDefined();
  });

  it('should have a persona property', () => {
    expect(workflowDTO.persona).toBeUndefined();
    workflowDTO.persona = new PersonaWFDTO();
    expect(workflowDTO.persona).toBeInstanceOf(PersonaWFDTO);
  });

  it('should have a coacreditados property', () => {
    expect(workflowDTO.coacreditados).toBeUndefined();
    workflowDTO.coacreditados = [];
    expect(workflowDTO.coacreditados).toBeInstanceOf(Array);
    expect(workflowDTO.coacreditados).toHaveLength(0);
    workflowDTO.coacreditados.push(new PersonaWFDTO());
    expect(workflowDTO.coacreditados).toHaveLength(1);
    expect(workflowDTO.coacreditados[0]).toBeInstanceOf(PersonaWFDTO);
  });

  it('should have an informacionesTransaccionales property', () => {
    expect(workflowDTO.informacionesTransaccionales).toBeUndefined();
    workflowDTO.informacionesTransaccionales = [];
    expect(workflowDTO.informacionesTransaccionales).toBeInstanceOf(Array);
    expect(workflowDTO.informacionesTransaccionales).toHaveLength(0);
    workflowDTO.informacionesTransaccionales.push(new InformacionTransaccional());
    expect(workflowDTO.informacionesTransaccionales).toHaveLength(1);
    expect(workflowDTO.informacionesTransaccionales[0]).toBeInstanceOf(InformacionTransaccional);
  });

});